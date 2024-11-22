import { inject, Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import firebase from 'firebase/compat/app';
import { BehaviorSubject, catchError, from, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  private firestore = inject(AngularFirestore);
  private auth = inject(AngularFireAuth);

  private readonly STORAGE_KEY = 'user_likes';
  private readonly COUNTS_KEY = 'item_counts';

  private likeCountSubject = new BehaviorSubject<{ [key: string]: number }>({});
  likeCount$: Observable<{ [key: string]: number }> =
    this.likeCountSubject.asObservable();

  private likedItemsSubject = new BehaviorSubject<string[]>(
    this.getUserLikes(),
  );
  likedItems$ = this.likedItemsSubject.asObservable();

  constructor() {
    this.initializeFromStorage();
  }

  private initializeFromStorage(): void {
    const counts = localStorage.getItem(this.COUNTS_KEY);
    if (counts) {
      this.likeCountSubject.next(JSON.parse(counts));
    }
  }

  private getUserIdentifier(): string {
    let userId = localStorage.getItem('anonymous_user_id');
    if (!userId) {
      userId = 'anon_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('anonymous_user_id', userId);
    }
    return userId;
  }

  private getUserLikes(): string[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private updateStorageLikes(itemId: string, isLiking: boolean): void {
    let userLikes = this.getUserLikes();

    if (isLiking) {
      if (!userLikes.includes(itemId)) {
        userLikes.push(itemId);
      }
    } else {
      userLikes = userLikes.filter((id) => id !== itemId);
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(userLikes));
    this.likedItemsSubject.next(userLikes);

    // Update local counts
    const currentCounts = this.likeCountSubject.value;
    const newCount = (currentCounts[itemId] || 0) + (isLiking ? 1 : -1);
    const newCounts = { ...currentCounts, [itemId]: Math.max(0, newCount) };

    this.likeCountSubject.next(newCounts);
    localStorage.setItem(this.COUNTS_KEY, JSON.stringify(newCounts));
  }

  likeItem(itemId: string): Observable<void> {
    const isCurrentlyLiked = this.hasUserLiked(itemId);

    // Update local storage and UI immediately
    this.updateStorageLikes(itemId, !isCurrentlyLiked);

    // Try to update Firebase in the background
    try {
      return from(
        this.firestore
          .collection('items')
          .doc(itemId)
          .update({
            likeCount: firebase.firestore.FieldValue.increment(
              isCurrentlyLiked ? -1 : 1,
            ),
            lastLikedAt: firebase.firestore.FieldValue.serverTimestamp(),
          }),
      ).pipe(
        catchError((error) => {
          console.error('Failed to update Firebase:', error);
          // Revert local changes if Firebase update fails
          this.updateStorageLikes(itemId, isCurrentlyLiked);
          return of(undefined);
        }),
      );
    } catch (error) {
      console.error('Failed to update Firebase:', error);
      // Revert local changes if Firebase operation fails
      this.updateStorageLikes(itemId, isCurrentlyLiked);
      return of(undefined);
    }
  }

  isLiked(itemId: string): Observable<boolean> {
    return this.likedItems$.pipe(
      map((likedItems) => likedItems.includes(itemId)),
    );
  }

  isLikedSync(itemId: string): boolean {
    return this.getUserLikes().includes(itemId);
  }

  private hasUserLiked(itemId: string): boolean {
    return this.getUserLikes().includes(itemId);
  }

  getLikeCount(itemId: string): Observable<number> {
    const localCount = this.likeCountSubject.value[itemId] || 0;

    // First return local count
    if (localCount > 0) {
      return of(localCount);
    }

    // If no local count, try to get from Firebase
    return this.firestore
      .collection('items')
      .doc(itemId)
      .valueChanges()
      .pipe(
        map((item: any) => item?.likeCount || 0),
        tap((count) => {
          const newCounts = {
            ...this.likeCountSubject.value,
            [itemId]: count,
          };
          this.likeCountSubject.next(newCounts);
          localStorage.setItem(this.COUNTS_KEY, JSON.stringify(newCounts));
        }),
        catchError(() => of(localCount)),
      );
  }
}
