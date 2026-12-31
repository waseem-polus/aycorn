import { LandPlot } from "lucide-react";
import { Button } from "@/components/ui/button";
import ChecklistsSideDrawer from "@/features/checklists/sidedrawer/checklists-side-drawer";
import { useIsMobile } from "@/hooks/useMobile";

export function ProjectChecklists() {
  const isMobile = useIsMobile();

  return (
    <ChecklistsSideDrawer>
      <Button
        variant="outline"
        size={isMobile ? "icon" : "default"}
        aria-label="Checklists"
      >
        <LandPlot />
        {!isMobile && "Checklists"}
      </Button>
    </ChecklistsSideDrawer>
  );
}
