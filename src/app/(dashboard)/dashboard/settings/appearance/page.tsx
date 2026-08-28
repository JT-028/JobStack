import { AppearanceForm } from "@/components/settings/appearance-form";
import { ContentSection } from "@/components/settings/content-section";

export default function AppearanceSettingsPage() {
  return (
    <ContentSection
      title="Appearance"
      description="Color mode, built-in palettes, and up to three custom JobStack themes synced to your account."
    >
      <AppearanceForm />
    </ContentSection>
  );
}
