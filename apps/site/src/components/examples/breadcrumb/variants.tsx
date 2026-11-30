import { Breadcrumb, BreadcrumbItem, BreadcrumbSelect } from "@horon-ai/react";

import { Backdrop } from "../../demo-backdrop";

export default function BreadcrumbVariants() {
  return (
    <Backdrop>
      <div className="flex w-full max-w-xl flex-col gap-3">
        <Breadcrumb surface="solid" separator="/">
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbSelect
            label="Switch component group"
            items={[
              { value: "display", label: "Display" },
              { value: "input", label: "Input" },
              { value: "navigation", label: "Navigation" },
            ]}
          >
            Navigation
          </BreadcrumbSelect>
          <BreadcrumbItem current>Breadcrumb</BreadcrumbItem>
        </Breadcrumb>
        <Breadcrumb surface="solid">
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbItem href="/projects" truncate>
            A project name long enough to need an ellipsis
          </BreadcrumbItem>
          <BreadcrumbItem current>Settings</BreadcrumbItem>
        </Breadcrumb>
      </div>
    </Backdrop>
  );
}
