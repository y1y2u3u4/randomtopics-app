import NoisePage, { noiseMetadata } from "@/components/noise/NoisePage";

export const metadata = noiseMetadata("alarm");

export default function Page() {
  return <NoisePage id="alarm" />;
}
