import WouldYouRatherCollectionPage, { wouldYouRatherMetadata } from "@/components/collections/WouldYouRatherCollectionPage";
import { getWouldYouRatherCollection } from "@/data/wouldYouRatherCollections";

const c = getWouldYouRatherCollection("new-year");
export const metadata = wouldYouRatherMetadata(c);

export default function NewYearWouldYouRatherPage() {
  return <WouldYouRatherCollectionPage c={c} />;
}
