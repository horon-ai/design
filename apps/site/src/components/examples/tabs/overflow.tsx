import { Tabs, TabsList, TabsTab } from "@horon-ai/react";

const sections = ["Overview", "Activity", "Members", "Files", "Reports", "Settings", "Billing", "Integrations"];

export default function TabsOverflow() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-6">
      <Tabs defaultValue="Overview">
        <TabsList>
          {sections.map((section) => (
            <TabsTab key={section} value={section}>
              {section}
            </TabsTab>
          ))}
        </TabsList>
      </Tabs>
      <Tabs defaultValue="Overview">
        <TabsList variant="underline">
          {sections.map((section) => (
            <TabsTab key={section} value={section}>
              {section}
            </TabsTab>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}
