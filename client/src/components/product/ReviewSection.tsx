import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { RatingStars } from '@/components/common/RatingStars';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { getErrorMessage } from '@/lib/api';
import { cn, formatDate } from '@/lib/utils';
import { reviewSchema, validate } from '@/lib/validation';
import { productService } from '@/services/products';
import { useAppSelector } from '@/store/hooks';

export function ReviewSection({ slug }: { slug: string }) {
  const user = useAppSelector((state) => state.auth.user);
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['reviews', slug],
    queryFn: () => productService.reviews(slug),
  });

  const submit = useMutation({
    mutationFn: (data: { rating: number; comment: string }) => productService.saveReview(slug, data),
    onSuccess: () => {
      toast.success('Thanks for your review');
      setRating(0);
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['reviews', slug] });
      queryClient.invalidateQueries({ queryKey: ['product', slug] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validate(reviewSchema, { rating, comment });
    setErrors(result.errors);
    if (result.data) submit.mutate(result.data);
  };

  return (
    <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <h2 className="font-heading text-2xl font-bold">Ratings and reviews</h2>
        {user ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  onClick={() => setRating(star)}
                  className="cursor-pointer"
                >
                  <Star className={cn('size-7', star <= rating ? 'fill-amber-400 text-amber-400' : 'text-border')} />
                </button>
              ))}
            </div>
            {errors.rating && <p className="text-xs text-destructive">{errors.rating}</p>}
            <Textarea
              placeholder="What did you like or dislike?"
              value={comment}
              aria-invalid={!!errors.comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {errors.comment && <p className="text-xs text-destructive">{errors.comment}</p>}
            <Button type="submit" disabled={submit.isPending}>
              {submit.isPending ? 'Posting...' : 'Post review'}
            </Button>
          </form>
        ) : (
          <p className="mt-4 text-muted-foreground">
            <Link to="/login" className="font-medium text-primary hover:underline">
              Log in
            </Link>{' '}
            to write a review.
          </p>
        )}
      </div>

      <div className="space-y-4">
        {isLoading && <Skeleton className="h-24" />}
        {reviews?.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
            No written reviews yet. Be the first to share your thoughts.
          </p>
        )}
        {reviews?.map((review) => (
          <article key={review._id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <RatingStars rating={review.rating} size={14} />
              <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
            </div>
            <p className="mt-2 text-sm">{review.comment}</p>
            <p className="mt-2 text-xs font-medium text-muted-foreground">{review.user?.name ?? 'Customer'}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
