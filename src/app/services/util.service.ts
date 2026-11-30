import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UtilService {
  // setting = inject(UtilService);
  constructor() {}

  getRandomItem(arr: any[]) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  getRandomItems(arr: any[], num: number) {
    const newArr = [];

    for (let i = 0; i < num; i++) {
      const randomItem = this.getRandomItem(arr);
      newArr.push(randomItem);
    }

    return newArr;
  }
}
