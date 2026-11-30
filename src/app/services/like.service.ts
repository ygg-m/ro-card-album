import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  getDoc,
  increment,
  serverTimestamp,
  updateDoc,
} from '@angular/fire/firestore';
import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  private firestore = inject(Firestore);

  private readonly STORAGE_KEY = 'user_likes';
  private readonly COUNTS_KEY = 'item_counts';

  private likeCountSubject = new BehaviorSubject<{ [key: string]: number }>({});
  likeCount$ = this.likeCountSubject.asObservable();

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

    const currentCounts = this.likeCountSubject.value;
    const newCount = (currentCounts[itemId] || 0) + (isLiking ? 1 : -1);
    const newCounts = { ...currentCounts, [itemId]: Math.max(0, newCount) };

    this.likeCountSubject.next(newCounts);
    localStorage.setItem(this.COUNTS_KEY, JSON.stringify(newCounts));
  }

  likeItem(itemId: string): Observable<void> {
    const isCurrentlyLiked = this.hasUserLiked(itemId);
    this.updateStorageLikes(itemId, !isCurrentlyLiked);

    try {
      const itemDoc = doc(collection(this.firestore, 'items'), itemId);
      return from(
        updateDoc(itemDoc, {
          likeCount: increment(isCurrentlyLiked ? -1 : 1),
          lastLikedAt: serverTimestamp(),
        }),
      ).pipe(
        catchError((error) => {
          console.error('Failed to update Firebase:', error);
          this.updateStorageLikes(itemId, isCurrentlyLiked);
          return of(undefined);
        }),
      );
    } catch (error) {
      console.error('Failed to update Firebase:', error);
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

    if (localCount > 0) {
      return of(localCount);
    }

    const itemDoc = doc(collection(this.firestore, 'items'), itemId);
    return from(getDoc(itemDoc)).pipe(
      map((doc) => doc.data()?.['likeCount'] || 0),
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
