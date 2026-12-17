import NoisePage, { noiseMetadata } from "@/components/noise/NoisePage";

export const metadata = noiseMetadata("christmas");

export default function Page() {
  return <NoisePage id="christmas" />;
}
