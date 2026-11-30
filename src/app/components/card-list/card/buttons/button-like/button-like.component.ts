import { TooltipDirective } from '@/directives/tooltip.directive';
import { LikeService } from '@/services/like.service';
import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { IconComponent } from '../../../../icon/icon.component';

@Component({
  selector: 'app-button-like',
  standalone: true,
  imports: [IconComponent, TooltipDirective],
  templateUrl: './button-like.component.html',
  styleUrl: './button-like.component.scss',
})
export class ButtonLikeComponent implements OnInit, OnDestroy {
  @Input() itemId!: string;
  @Input() showAtTop: boolean;

  isLiked: boolean;
  private likeSubscription?: Subscription;

  LikeService = inject(LikeService);

  ngOnInit() {
    this.likeSubscription = this.LikeService.isLiked(this.itemId).subscribe(
      (isLiked) => {
        this.isLiked = isLiked;
      },
    );
  }

  ngOnDestroy() {
    this.likeSubscription?.unsubscribe();
  }

  toggleLike() {
    this.LikeService.likeItem(this.itemId).subscribe();
  }
}
