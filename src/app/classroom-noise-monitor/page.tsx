import NoisePage, { noiseMetadata } from "@/components/noise/NoisePage";

export const metadata = noiseMetadata("main");

export default function Page() {
  return <NoisePage id="main" />;
}
