import { ArchivedSection } from "@/components/settings/archived-section";
import { ContentSection } from "@/components/settings/content-section";

export default function ArchivedSettingsPage() {
  return (
    <ContentSection
      title="Recently archived"
      description="Restore applications you archived from the board or table."
      wide
    >
      <ArchivedSection />
    </ContentSection>
  );
}
