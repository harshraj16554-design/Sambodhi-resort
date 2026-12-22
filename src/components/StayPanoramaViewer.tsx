import type { StayCategorySpec } from '../data/stayExplorerData';
import { UniversalRoomTour } from './UniversalRoomTour';

interface StayPanoramaViewerProps {
  categories: StayCategorySpec[];
  selectedSlug: string;
  onSelectCategory: (slug: string) => void;
  onCheckAvailability: (roomName: string) => void;
  onClose: () => void;
}

export function StayPanoramaViewer({
  selectedSlug,
  onSelectCategory,
  onCheckAvailability,
  onClose,
}: StayPanoramaViewerProps) {
  return (
    <UniversalRoomTour
      initialCategorySlug={selectedSlug}
      allowCategorySwitch
      onCategoryChange={onSelectCategory}
      onCheckAvailability={onCheckAvailability}
      onClose={onClose}
    />
  );
}
