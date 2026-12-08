"use client";

import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion";
import { Button } from "@ui-sdk/react/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/react/menu";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@ui-sdk/react/meter";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@ui-sdk/react/progress";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui-sdk/react/slider";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { useState } from "react";
import { Icon, type IconName } from "../icons";
import { Card, Head, Heatmap, useRoot } from "./kit";
import { Cover, Dial } from "./signature";

function Range({ label, value }: { label: string; value: number }) {
  return (
    <Slider defaultValue={value} min={0} max={1} step={0.01} format={{ style: "percent", maximumFractionDigits: 0 }}>
      <div className="flex items-baseline justify-between">
        <span data-slot="label">{label}</span>
        <SliderValue />
      </div>
      <SliderControl>
        <SliderTrack>
          <SliderIndicator />
          <SliderThumb aria-label={label} />
        </SliderTrack>
      </SliderControl>
    </Slider>
  );
}

export function LivingRoom() {
  const [on, setOn] = useState(true);
  return (
    <Card>
      <Head
        title="Living Room"
        text={on ? "4 lights on · 2,700K" : "All lights off"}
        aside={
          <Switch checked={on} onCheckedChange={setOn} aria-label="Living room lights">
            <SwitchThumb />
          </Switch>
        }
      />
      <Range label="Brightness" value={0.72} />
      <Range label="Shades" value={0.35} />
      <SegmentedControl aria-label="Scene" defaultValue="relax" className="w-full">
        <SegmentedControlIndicator />
        <SegmentedControlItem value="relax">Relax</SegmentedControlItem>
        <SegmentedControlItem value="focus">Focus</SegmentedControlItem>
        <SegmentedControlItem value="movie">Movie</SegmentedControlItem>
      </SegmentedControl>
    </Card>
  );
}

export function Thermostat() {
  const [t, setT] = useState(21.5);
  return (
    <Card>
      <Head title="Thermostat" text="Hallway · heating to target" aside={<span data-slot="badge" data-tone="accent">Heat</span>} />
      <div className="relative">
        <Dial value={t} min={16} max={28} label="Target temperature" onChange={setT} />
        <div className="absolute inset-x-0 bottom-0 flex justify-between">
          <Button data-size="icon" aria-label="Cooler" onClick={() => setT((v) => Math.max(16, +(v - 0.5).toFixed(1)))}>
            <Icon name="minus" />
          </Button>
          <Button data-size="icon" aria-label="Warmer" onClick={() => setT((v) => Math.min(28, +(v + 0.5).toFixed(1)))}>
            <Icon name="plus" />
          </Button>
        </div>
      </div>
      <Meter value={46}>
        <MeterLabel>Humidity</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <SegmentedControl aria-label="Mode" defaultValue="heat" className="w-full">
        <SegmentedControlIndicator />
        <SegmentedControlItem value="heat">Heat</SegmentedControlItem>
        <SegmentedControlItem value="cool">Cool</SegmentedControlItem>
        <SegmentedControlItem value="auto">Auto</SegmentedControlItem>
      </SegmentedControl>
    </Card>
  );
}

export function Kitchen() {
  const rows: [IconName, string, string, boolean][] = [
    ["lightbulb", "Island pendants", "3 bulbs", true],
    ["flame", "Range hood", "Off", false],
    ["plug", "Coffee machine", "Scheduled 6:45", true],
  ];
  return (
    <Card>
      <Head title="Kitchen" text="3 devices" />
      <ul data-slot="list">
        {rows.map(([icon, l, t, on], i) => (
          <li key={l}>
            <span data-slot="icon-tile" data-ink-tone={String(i + 1)}>
              <Icon name={icon} />
            </span>
            <span className="grid flex-1">
              <span className="font-medium">{l}</span>
              <span data-slot="caption">{t}</span>
            </span>
            <Switch defaultChecked={on} aria-label={l}>
              <SwitchThumb />
            </Switch>
          </li>
        ))}
      </ul>
      <div className="grid gap-2">
        <span data-slot="label">Light colour</span>
        <ToggleGroup aria-label="Light colour" defaultValue={["warm"]} className="self-start">
          {["warm", "neutral", "daylight"].map((v) => (
            <Toggle key={v} value={v} style={{ width: "auto", padding: "0 12px", fontWeight: 500, fontSize: "calc(var(--t-size) * 0.93)" }}>
              {v[0].toUpperCase() + v.slice(1)}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>
    </Card>
  );
}

export function NowPlaying() {
  const [playing, setPlaying] = useState(true);
  return (
    <Card>
      <div className="flex items-center gap-3.5">
        <Cover playing={playing} />
        <div className="grid min-w-0">
          <span data-slot="kicker">Kitchen · Living Room</span>
          <span className="truncate font-semibold">Slow Water</span>
          <span data-slot="caption" className="truncate">
            Mara Ilse — Low Tide
          </span>
        </div>
      </div>
      <Slider defaultValue={84} max={242}>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label="Position" />
          </SliderTrack>
        </SliderControl>
        <div className="flex justify-between tabular-nums" data-slot="caption">
          <span>1:24</span>
          <span>−2:38</span>
        </div>
      </Slider>
      <div className="flex items-center justify-center gap-2">
        <Button data-variant="ghost" data-size="icon" aria-label="Previous">
          <Icon name="chevronLeft" />
        </Button>
        <Button data-variant="primary" data-size="lg" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying((p) => !p)} style={{ width: "calc(var(--t-control) * 1.18)", padding: 0 }}>
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
              <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
            </svg>
          ) : (
            <Icon name="play" />
          )}
        </Button>
        <Button data-variant="ghost" data-size="icon" aria-label="Next">
          <Icon name="chevronRight" />
        </Button>
      </div>
      <div className="flex items-center gap-3">
        <Icon name="volume" className="opacity-60" />
        <Slider defaultValue={60} className="flex-1">
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="Volume" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </div>
    </Card>
  );
}

export function Energy() {
  return (
    <Card>
      <Head title="Yearly Activity" text="Energy used each day, 2026." />
      <Heatmap />
      <div className="flex items-center justify-between" data-slot="caption">
        <span>Less</span>
        <span className="flex gap-[3px]">
          {[0, 30, 55, 80, 100].map((p) => (
            <i key={p} className="size-2.5" style={{ borderRadius: "calc(2px * var(--t-round))", background: p ? `color-mix(in oklab, var(--t-chart-1) ${p}%, var(--t-well))` : "var(--t-well)" }} />
          ))}
        </span>
        <span>More</span>
      </div>
    </Card>
  );
}

export function Devices() {
  const root = useRoot();
  const rows: [IconName, string, string, "good" | "bad" | undefined, string][] = [
    ["laptop", "Studio MacBook", "Wi-Fi · 5 GHz", "good", "Online"],
    ["video", "Porch camera", "Last seen 2h ago", "bad", "Offline"],
    ["volume", "Kitchen speaker", "Ethernet", "good", "Online"],
    ["gauge", "Air monitor", "Battery 12%", undefined, "Low"],
  ];
  return (
    <Card>
      <Head title="Devices" text="4 on your network" aside={<Button data-size="sm"><Icon name="plus" />Add</Button>} />
      <ul data-slot="list">
        {rows.map(([icon, l, t, tone, s], i) => (
          <li key={l}>
            <span data-slot="icon-tile" data-ink-tone={String(i + 2)}>
              <Icon name={icon} />
            </span>
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-medium">{l}</span>
              <span data-slot="caption">{t}</span>
            </span>
            <span data-slot="badge" data-tone={tone}>
              {s}
            </span>
            <Menu container={root}>
              <MenuTrigger data-variant="ghost" aria-label={`Actions for ${l}`} style={{ width: "calc(var(--t-control) * 0.8)", height: "calc(var(--t-control) * 0.8)", padding: 0, background: "transparent", boxShadow: "none", border: 0 }}>
                <Icon name="more" />
              </MenuTrigger>
              <MenuContent>
                <MenuItem value="rename">
                  <Icon name="pencil" /> Rename
                </MenuItem>
                <MenuItem value="restart">
                  <Icon name="refresh" /> Restart
                </MenuItem>
                <MenuItem value="share">
                  <Icon name="link" /> Share access
                </MenuItem>
                <MenuItem value="forget" data-variant="danger">
                  <Icon name="trash" /> Forget device
                </MenuItem>
              </MenuContent>
            </Menu>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Faq() {
  const items = [
    ["Do automations run when I'm offline?", "Yes. Scenes and schedules live on the hub, so they keep running when your phone or the internet doesn't."],
    ["Can guests control the lights?", "Share a room, not the whole home. Guests see only what you share, and access ends when you say."],
    ["How much power does the hub use?", "About 2 watts, roughly a dollar a year."],
  ];
  return (
    <Card>
      <Head title="Questions" />
      <Accordion defaultValue={[items[0][0]]}>
        {items.map(([q, a]) => (
          <AccordionItem key={q} value={q}>
            <AccordionHeader>
              <AccordionTrigger>
                {q}
                <Icon name="chevronDown" />
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <p>{a}</p>
            </AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </Card>
  );
}

export function Syncing() {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <span data-slot="spinner" aria-hidden />
        <span className="grid flex-1">
          <span className="font-medium">Syncing photos</span>
          <span data-slot="caption">1,204 of 1,880 · about 2 min left</span>
        </span>
      </div>
      <Progress value={64}>
        <ProgressLabel className="sr-only">Sync progress</ProgressLabel>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
        <ProgressValue className="sr-only" />
      </Progress>
      <div className="flex justify-end gap-2">
        <Button data-size="sm" data-variant="ghost">
          Pause
        </Button>
        <Button data-size="sm">Cancel</Button>
      </div>
    </Card>
  );
}

export function Scenes() {
  const scenes: Record<string, [IconName, string, string][]> = {
    morning: [
      ["lightbulb", "Lights to 60%", "6:45"],
      ["volume", "Play morning radio", "6:50"],
      ["flame", "Heat to 21°", "6:30"],
    ],
    evening: [
      ["lightbulb", "Dim to warm", "Sunset"],
      ["lock", "Lock front door", "22:00"],
    ],
    away: [
      ["shield", "Arm cameras", "On leave"],
      ["plug", "Cut standby power", "On leave"],
      ["leaf", "Eco heating", "On leave"],
    ],
  };
  return (
    <Card>
      <Head title="Scenes" text="Routines that run themselves." />
      <Tabs defaultValue="morning" className="grid gap-3">
        <TabsList aria-label="Scenes" className="w-full">
          <TabsIndicator />
          <TabsTab value="morning">Morning</TabsTab>
          <TabsTab value="evening">Evening</TabsTab>
          <TabsTab value="away">Away</TabsTab>
        </TabsList>
        {Object.entries(scenes).map(([k, rows]) => (
          <TabsPanel key={k} value={k}>
            <ul data-slot="list">
              {rows.map(([icon, l, w], i) => (
                <li key={l}>
                  <Icon name={icon} data-ink-tone={String(i + 1)} />
                  <span className="flex-1">{l}</span>
                  <span data-slot="caption" className="tabular-nums">
                    {w}
                  </span>
                </li>
              ))}
            </ul>
          </TabsPanel>
        ))}
      </Tabs>
    </Card>
  );
}
