import { useState } from "react";
import { Star } from "lucide-react";
import { insightImage, type Review } from "../../services/baseApi";

export default function ReviewIdentity({ review, photoClass }: { review: Review; photoClass: string }) {
  const [failedPhoto, setFailedPhoto] = useState("");
  const photo = insightImage(review.photoUrl || "");
  const initials = review.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  const role = [review.title, review.company].filter(Boolean).join(" \u00b7 ");
  const rating = review.ratingConfirmed ? review.rating : null;

  return (
    <>
      <div className={photoClass} aria-hidden="true">
        {photo && photo !== failedPhoto ? (
          <img src={photo} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailedPhoto(photo)} />
        ) : initials}
      </div>
      <div className="review-identity">
        <strong>{review.name}</strong>
        {role && <span>{role}</span>}
        {rating && rating >= 1 && rating <= 5 && Number.isInteger(rating) ? (
          <div className="review-identity__stars" role="img" aria-label={rating + " out of 5 stars"}>
            {[1, 2, 3, 4, 5].map(score => (
              <Star key={score} size={15} strokeWidth={1.6} aria-hidden="true"
                fill={score <= rating ? "currentColor" : "none"} />
            ))}
            <b>{rating}/5</b>
          </div>
        ) : null}
      </div>
    </>
  );
}
