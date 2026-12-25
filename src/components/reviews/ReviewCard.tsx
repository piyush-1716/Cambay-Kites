import React, { useState } from "react";
import { Check } from "lucide-react";
import { StarRating } from "./StarRating";
import type { ApiReview } from "@/services/api";

interface ReviewCardProps {
  review: ApiReview;
  onImageClick?: (images: string[], index: number) => void;
}

export function ReviewCard({ review, onImageClick }: ReviewCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const images = (review.review_images ?? []).map((img) => img.image_url).filter(Boolean);

  const initial = (review.reviewer_name?.trim()?.[0] || "U").toUpperCase();
  const shouldTruncate = review.body && review.body.length > 240;

  return (
    <div className="bg-card rounded-2xl p-4 sm:p-5 border border-border/80 shadow-xs hover:border-primary/30 transition-all space-y-2.5 h-full">
      {/* Reviewer + stars (no date shown to customers) */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-secondary text-primary flex items-center justify-center font-semibold text-sm border border-border/60 flex-shrink-0">
          {initial}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm sm:text-base text-foreground">{review.reviewer_name}</span>
            {review.verified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary/10 text-primary border border-primary/20 leading-none">
                <Check className="w-3 h-3 text-primary stroke-[2.5]" />
                Verified Buyer
              </span>
            )}
          </div>
          <StarRating rating={review.rating} size="sm" />
        </div>
      </div>

      {/* Review Title */}
      {review.title && (
        <h4 className="font-semibold text-base text-foreground leading-snug">
          {review.title}
        </h4>
      )}

      {/* Review Body */}
      {review.body && (
        <div className="text-sm sm:text-[15px] text-foreground/80 leading-relaxed font-normal">
          <p className="whitespace-pre-line">
            {shouldTruncate && !isExpanded
              ? `${review.body.slice(0, 240)}...`
              : review.body}
          </p>
          {shouldTruncate && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-primary font-medium text-sm mt-1 hover:underline transition-colors focus:outline-none inline-block"
            >
              {isExpanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      )}

      {/* Review Photos */}
      {images.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto">
          {images.map((imgUrl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onImageClick?.(images, idx)}
              className="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 rounded-xl overflow-hidden border border-border shadow-xs hover:border-primary/60 hover:opacity-95 hover:scale-[1.02] transition-all focus:outline-none"
            >
              <img
                src={imgUrl}
                alt={`Customer review item ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
