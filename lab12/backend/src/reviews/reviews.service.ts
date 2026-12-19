import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewsRepo: Repository<Review>,
  ) {}

  findAll(): Promise<Review[]> {
    return this.reviewsRepo.find({ order: { createdAt: 'ASC' } });
  }

  create(dto: CreateReviewDto): Promise<Review> {
    const review = this.reviewsRepo.create({
      authorName: dto.authorName.trim(),
      rating: Number(dto.rating),
      comment: dto.comment.trim(),
    });
    return this.reviewsRepo.save(review);
  }
}
