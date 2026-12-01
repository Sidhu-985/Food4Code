import { NearbyExplorer } from "@/components/nearby/NearbyExplorer";

export const metadata = {
  title: "Nearby",
  description: "Find restaurants, cafés and bakeries near you, from OpenStreetMap.",
};

export default function NearbyPage() {
  return <NearbyExplorer />;
}
