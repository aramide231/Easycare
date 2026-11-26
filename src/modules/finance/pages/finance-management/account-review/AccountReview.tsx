import { IS_DEMO } from "@/config/dataSource";
import AccountReviewPreview from "./AccountReview.preview";

export default function AccountReview() {
  return IS_DEMO ? <AccountReviewPreview /> : <AccountReviewPreview />;
}
