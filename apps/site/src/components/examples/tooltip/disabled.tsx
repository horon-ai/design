import { Button, Tooltip } from "@horon-ai/react";

import { Backdrop } from "../../demo-backdrop";

export default function TooltipDisabled() {
  return (
    <Backdrop>
      <Tooltip label="Add a recipient first" side="bottom">
        <Button disabled>Send</Button>
      </Tooltip>
    </Backdrop>
  );
}
