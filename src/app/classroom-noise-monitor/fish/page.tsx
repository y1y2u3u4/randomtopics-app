import NoisePage, { noiseMetadata } from "@/components/noise/NoisePage";

export const metadata = noiseMetadata("fish");

export default function Page() {
  return <NoisePage id="fish" />;
}
