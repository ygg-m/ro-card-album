import { inject, Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  firestore = inject(AngularFirestore);
  auth = inject(AngularFireAuth);

  constructor() {}

  async likeItem(itemId: string) {
    const user = await this.auth.currentUser;
    if (!user) {
      throw new Error('User must be logged in to like an item');
    }

    const likeRef = this.firestore
      .collection('likes')
      .doc(`${itemId}_${user.uid}`);
    const likeDoc = await likeRef.get().toPromise();

    if (likeDoc.exists) {
      // User has already liked this item, so unlike it
      await likeRef.delete();
      await this.updateLikeCount(itemId, -1);
    } else {
      // User hasn't liked this item yet, so like it
      await likeRef.set({
        userId: user.uid,
        itemId: itemId,
        timestamp: new Date(),
      });
      await this.updateLikeCount(itemId, 1);
    }
  }

  private async updateLikeCount(itemId: string, increment: number) {
    const itemRef = this.firestore.collection('items').doc(itemId);
    await itemRef.update({
      likeCount: firebase.firestore.FieldValue.increment(increment),
    });
  }

  getLikeCount(itemId: string) {
    return this.firestore
      .collection('items')
      .doc(itemId)
      .valueChanges()
      .pipe(map((item: any) => item?.likeCount || 0));
  }

  getMostLikedItems(
    limit: number = 10,
    timeRange: 'allTime' | 'day' | 'week' | 'month' = 'allTime',
  ) {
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
