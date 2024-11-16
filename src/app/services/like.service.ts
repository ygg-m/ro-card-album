import { inject, Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { BehaviorSubject, from, Observable, of } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  private firestore = inject(AngularFirestore);
  private auth = inject(AngularFireAuth);

  private likeCountSubject = new BehaviorSubject<{ [key: string]: number }>({});
  likeCount$: Observable<{ [key: string]: number }> =
    this.likeCountSubject.asObservable();

  constructor() {}

  likeItem(itemId: string): Observable<void> {
    return this.auth.user.pipe(
      switchMap((user) => {
        if (!user) {
          throw new Error('User must be logged in to like an item');
        }
        const likeRef = this.firestore
          .collection('likes')
          .doc(`${itemId}_${user.uid}`);
        return from(likeRef.get());
      }),
      switchMap((likeDoc) => {
        if (likeDoc.exists) {
          return from(likeDoc.ref.delete()).pipe(
            tap(() => this.updateLikeCount(itemId, -1)),
          );
        } else {
          return from(
            likeDoc.ref.set({
              userId: likeDoc.id.split('_')[1],
              itemId: itemId,
              timestamp: new Date(),
            }),
          ).pipe(tap(() => this.updateLikeCount(itemId, 1)));
        }
      }),
    );
  }

  private updateLikeCount(itemId: string, increment: number): void {
    const currentLikeCount = this.likeCountSubject.value[itemId] || 0;
    this.likeCountSubject.next({
      ...this.likeCountSubject.value,
      [itemId]: currentLikeCount + increment,
    });

    this.firestore
      .collection('items')
      .doc(itemId)
      .update({
        // TODO : increment firebase
        // likeCount: this.firestore.FieldValue.increment(increment),
      });
  }

  getLikeCount(itemId: string): Observable<number> {
    return this.likeCount$.pipe(
      map((counts) => counts[itemId] || 0),
      switchMap((count) => {
        if (count === 0) {
          return this.firestore
            .collection('items')
            .doc(itemId)
            .valueChanges()
            .pipe(
              map((item: any) => item?.likeCount || 0),
              tap((firebaseCount) => {
                this.likeCountSubject.next({
                  ...this.likeCountSubject.value,
                  [itemId]: firebaseCount,
                });
              }),
            );
        }
        return of(count);
      }),
    );
  }

  getMostLikedItems(
    limit: number = 10,
    timeRange: 'allTime' | 'day' | 'week' | 'month' = 'allTime',
  ): Observable<any[]> {
    let query = this.firestore
      .collection('items')
      .orderBy('likeCount', 'desc')
      .limit(limit);

    if (timeRange !== 'allTime') {
      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case 'day':
          startDate = new Date(now.setDate(now.getDate() - 1));
          break;
        case 'week':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'month':
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
      }

      query = query.where('lastLikedAt', '>=', startDate);
    }

    return query.valueChanges({ idField: 'id' });
  }
}
