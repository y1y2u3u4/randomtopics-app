import NoisePage, { noiseMetadata } from "@/components/noise/NoisePage";

export const metadata = noiseMetadata("animals");

export default function Page() {
  return <NoisePage id="animals" />;
}
