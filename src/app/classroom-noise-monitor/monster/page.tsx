import NoisePage, { noiseMetadata } from "@/components/noise/NoisePage";

export const metadata = noiseMetadata("monster");

export default function Page() {
  return <NoisePage id="monster" />;
}
