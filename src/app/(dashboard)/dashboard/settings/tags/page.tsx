import { ContentSection } from "@/components/settings/content-section";
import { TagsSection } from "@/components/settings/tags-section";

export default function TagsSettingsPage() {
  return (
    <ContentSection
      title="Tags"
      description="Create and manage tags you can attach to applications."
    >
      <TagsSection />
    </ContentSection>
  );
}
