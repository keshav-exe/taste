import { Toolbar, ToolbarButton, ToolbarSeparator } from "@ui-sdk/react/toolbar";
import { CfButton, CfCheckbox, CfMenu, CfSegmented, CfSelect, CfSlider, CfSwitch, CfToggle, CfTooltip, FileRow, type File } from "./kit";
import { CSS } from "./styles";
import { useState, type ReactNode } from "react";

// A complete screen in Chamfer: a formatting bar, a primary and a secondary action, a file
// picker, a segmented range, a slider, checkboxes, a switch and a file list. Icons come in as a
// prop, so the project's own pack draws them.

type IconName = "bold" | "italic" | "highlighter" | "more" | "pencil" | "copy" | "link" | "trash" | "eye" | "upload" | "check";
type Icon = (props: { name: IconName; size?: number }) => ReactNode;

const FILES: File[] = [
  { name: "ember-launch-plan-review-v2.pdf", kind: "pdf", date: "Nov 3" },
  { name: "ember-launch-plan-review-v3.pdf", kind: "pdf", date: "Nov 10" },
  { name: "ember-launch-plan-legal-notes.pdf", kind: "pdf", date: "Nov 11" },
  { name: "ember-launch-plan-keynote-final.key", kind: "key", date: "Nov 18" },
  { name: "ember-launch-plan-assets-export.zip", kind: "zip", date: "Nov 21" },
];

export default function Chamfer({ Icon }: { Icon: Icon }) {
  const [published, setPublished] = useState<"idle" | "busy" | "done">("idle");
  return (
    <div className="cf grid size-full place-content-center bg-white font-sans">
      <style>{CSS}</style>
      <div className="grid w-[656px] gap-9">
        <div className="flex items-center justify-between">
          <Toolbar aria-label="Formatting" className="cf-toolbar">
            <CfTooltip content="Bold" shortcut="mod+b">
              <CfToggle aria-label="Bold" defaultPressed>
                <Icon name="bold" size={17} />
              </CfToggle>
            </CfTooltip>
            <CfTooltip content="Italic" shortcut="mod+i">
              <CfToggle aria-label="Italic">
                <Icon name="italic" size={17} />
              </CfToggle>
            </CfTooltip>
            <CfTooltip content="Highlight" shortcut="mod+shift+h">
              <CfToggle aria-label="Highlight">
                <Icon name="highlighter" size={17} />
              </CfToggle>
            </CfTooltip>
            <ToolbarSeparator className="cf-tsep" />
            <CfMenu
              trigger={
                <ToolbarButton className="cf-btn cf-tile" data-icon="" aria-label="More actions">
                  <Icon name="more" size={17} />
                </ToolbarButton>
              }
              actions={[
                { value: "rename", label: "Rename", icon: <Icon name="pencil" size={16} />, shortcut: "mod+r" },
                { value: "duplicate", label: "Duplicate", icon: <Icon name="copy" size={16} />, shortcut: "mod+d" },
                { value: "link", label: "Copy link", icon: <Icon name="link" size={16} />, shortcut: "mod+l" },
                "separator",
                { value: "delete", label: "Delete", icon: <Icon name="trash" size={16} />, shortcut: "mod+backspace", danger: true },
              ]}
            />
          </Toolbar>

          <div className="flex items-center gap-2.5">
            <CfButton variant="metal">
              <Icon name="eye" size={17} />
              Preview
            </CfButton>
            <CfButton
              variant="volt"
              data-target="publish"
              data-state={published}
              className="cf-publish"
              onClick={() => {
                if (published !== "idle") return;
                setPublished("busy");
                setTimeout(() => setPublished("done"), 900);
              }}
            >
              <span className="cf-publish-icon" aria-hidden>
                <Icon name="upload" size={17} />
                <Icon name="check" size={17} />
              </span>
              {published === "idle" ? "Publish" : published === "busy" ? "Publishing" : "Published"}
            </CfButton>
          </div>
        </div>

        <div className="grid grid-cols-[272px_344px] items-start gap-10">
          <div className="grid gap-6">
            <CfSelect label="Attachment" files={FILES} defaultValue={FILES[1].name} />
            <CfSegmented
              aria-label="Range"
              defaultValue="week"
              items={[
                { value: "day", label: "Day" },
                { value: "week", label: "Week" },
                { value: "month", label: "Month" },
              ]}
            />
            <CfSlider label="Heat" defaultValue={64} unit="%" />
            <div className="grid gap-3.5">
              <CfCheckbox label="Notify reviewers" defaultChecked />
              <CfCheckbox label="Lock after publish" data-target="lock" />
              <CfSwitch label="Keep version history" defaultChecked />
            </div>
          </div>

          <ul className="cf-files" aria-label="Files">
            {FILES.map((f) => (
              <FileRow key={f.name} file={f} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
