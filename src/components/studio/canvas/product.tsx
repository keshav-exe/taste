"use client";

import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar";
import { Button } from "@ui-sdk/react/button";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Dialog, DialogBackdrop, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@ui-sdk/react/menu";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui-sdk/react/slider";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { Textarea } from "@ui-sdk/react/textarea";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { useState } from "react";
import { Icon, type IconName } from "../icons";
import { Card, Head, useRoot } from "./kit";

export function Sidebar() {
  const root = useRoot();
  const [at, setAt] = useState("inbox");
  const nav: [string, IconName, string, number?][] = [
    ["inbox", "inbox", "Inbox", 12],
    ["projects", "folder", "Projects"],
    ["reports", "chart", "Reports"],
    ["team", "users", "Team", 3],
    ["billing", "card", "Billing"],
    ["settings", "settings", "Settings"],
  ];
  return (
    <Card>
      <Select defaultValue="northwind" container={root}>
        <SelectTrigger aria-label="Workspace">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar style={{ width: 22, height: 22, fontSize: 10 }}>
              <AvatarFallback>NW</AvatarFallback>
            </Avatar>
            <SelectValue />
          </span>
          <Icon name="chevronsUpDown" />
        </SelectTrigger>
        <SelectContent>
          {[
            ["northwind", "Northwind"],
            ["globex", "Globex Labs"],
            ["initech", "Initech"],
          ].map(([v, l]) => (
            <SelectItem key={v} value={v}>
              <SelectItemText>{l}</SelectItemText>
              <SelectItemIndicator>
                <Icon name="check" size={15} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <nav className="grid gap-0.5" aria-label="Workspace">
        {nav.map(([id, icon, l, n]) => (
          <button key={id} type="button" data-slot="nav-item" aria-current={at === id ? "page" : undefined} onClick={() => setAt(id)}>
            <Icon name={icon} />
            {l}
            {n !== undefined && <span data-slot="badge">{n}</span>}
          </button>
        ))}
      </nav>
      <hr data-slot="separator" />
      <div className="flex items-center gap-2.5">
        <Avatar>
          <AvatarFallback>MO</AvatarFallback>
        </Avatar>
        <span className="grid min-w-0 flex-1">
          <span className="truncate font-medium">Maya Okafor</span>
          <span data-slot="caption" className="truncate">
            maya@northwind.dev
          </span>
        </span>
        <Button data-variant="ghost" data-size="icon" aria-label="Sign out">
          <Icon name="lock" />
        </Button>
      </div>
    </Card>
  );
}

const PEOPLE = [
  { i: "MO", who: "Maya Okafor", role: "Owner", email: "maya@northwind.dev" },
  { i: "JL", who: "Jun Li", role: "Admin", email: "jun@northwind.dev" },
  { i: "SR", who: "Sam Rivera", role: "Member", email: "sam@northwind.dev" },
  { i: "AK", who: "Aiko Kato", role: "Viewer", email: "aiko@northwind.dev" },
];

export function Team() {
  const root = useRoot();
  return (
    <Card>
      <Head title="Team Members" text="Invite people to collaborate." />
      <ul data-slot="list">
        {PEOPLE.map((p) => (
          <li key={p.i}>
            <Avatar>
              <AvatarFallback>{p.i}</AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-medium">{p.who}</span>
              <span data-slot="caption" className="truncate">
                {p.email}
              </span>
            </span>
            <Menu container={root}>
              <MenuTrigger data-size="sm" style={{ height: "calc(var(--t-control) * 0.8)", padding: "0 10px", fontSize: "calc(var(--t-size) * 0.93)" }}>
                {p.role}
                <Icon name="chevronDown" size={14} />
              </MenuTrigger>
              <MenuContent>
                <MenuItem value="admin">
                  <Icon name="shield" /> Admin
                </MenuItem>
                <MenuItem value="member">
                  <Icon name="user" /> Member
                </MenuItem>
                <MenuItem value="viewer">
                  <Icon name="eye" /> Viewer
                </MenuItem>
                <MenuSeparator />
                <MenuItem value="remove" data-variant="danger">
                  <Icon name="trash" /> Remove
                </MenuItem>
              </MenuContent>
            </Menu>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Tools() {
  const root = useRoot();
  const tools: [string, IconName, string, string][] = [
    ["select", "pointer", "Select", "V"],
    ["pen", "pen", "Pen", "P"],
    ["text", "type", "Text", "T"],
    ["shape", "shapes", "Shapes", "R"],
    ["image", "image", "Image", "I"],
  ];
  return (
    <Card>
      <Head title="Canvas Tools" text="Hover for shortcuts." />
      <ToggleGroup aria-label="Tool" defaultValue={["pen"]} className="self-start">
        {tools.map(([v, icon, l, k]) => (
          <Tooltip key={v} container={root}>
            <TooltipTrigger render={<Toggle value={v} aria-label={l} />}>
              <Icon name={icon} />
            </TooltipTrigger>
            <TooltipContent>
              {l} <span data-slot="kbd">{k}</span>
            </TooltipContent>
          </Tooltip>
        ))}
      </ToggleGroup>
      <Slider defaultValue={4} min={1} max={24}>
        <div className="flex items-baseline justify-between">
          <span data-slot="label">Stroke</span>
          <SliderValue />
        </div>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label="Stroke width" />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Card>
  );
}

export function Invite() {
  return (
    <Card>
      <Head title="Invite your team" text="They get every project in this workspace." />
      <div className="flex gap-2">
        <Input aria-label="Email" placeholder="name@company.com" />
        <Button data-variant="primary">Invite</Button>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          {PEOPLE.map((p) => (
            <Avatar key={p.i} style={{ boxShadow: "0 0 0 2px var(--t-surface)" }}>
              <AvatarFallback>{p.i}</AvatarFallback>
            </Avatar>
          ))}
        </div>
        <span data-slot="caption">4 members, 2 pending</span>
      </div>
    </Card>
  );
}

export function Plan() {
  const plans = [
    { v: "hobby", name: "Hobby", text: "One project, community support.", price: "Free" },
    { v: "pro", name: "Pro", text: "Unlimited projects and previews.", price: "$20" },
    { v: "team", name: "Team", text: "Roles, audit log and SSO.", price: "$60" },
  ];
  return (
    <Card>
      <Head title="Plan" text="Billed monthly. Cancel any time." />
      <RadioGroup aria-label="Plan" defaultValue="pro" className="grid gap-2.5">
        {plans.map((p) => (
          <label key={p.v} className="flex items-center gap-3">
            <Radio value={p.v}>
              <RadioIndicator />
            </Radio>
            <span className="grid flex-1">
              <span data-slot="label">{p.name}</span>
              <span data-slot="caption">{p.text}</span>
            </span>
            <span className="font-medium tabular-nums">{p.price}</span>
          </label>
        ))}
      </RadioGroup>
      <Button data-variant="primary" data-block>
        Continue
      </Button>
    </Card>
  );
}

export function SignIn() {
  return (
    <Card>
      <Head title="Welcome back" text="Sign in to Northwind." />
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" placeholder="you@company.com" />
      </Field>
      <Field>
        <FieldLabel>Password</FieldLabel>
        <Input type="password" defaultValue="hunter22" />
        <FieldDescription>At least 8 characters.</FieldDescription>
      </Field>
      <label className="flex items-center gap-2.5">
        <Checkbox defaultChecked>
          <CheckboxIndicator>
            <Icon name="check" size={12} strokeWidth={3} />
          </CheckboxIndicator>
        </Checkbox>
        <span>Keep me signed in</span>
      </label>
      <Button data-variant="primary" data-block>
        Sign in
      </Button>
      <div className="flex items-center gap-3" data-slot="caption">
        <hr data-slot="separator" style={{ flex: 1 }} />
        or
        <hr data-slot="separator" style={{ flex: 1 }} />
      </div>
      <Button data-block>
        <Icon name="key" />
        Use a passkey
      </Button>
    </Card>
  );
}

export function DangerZone() {
  const root = useRoot();
  return (
    <Card>
      <Head title="Delete project" text="Removes northwind-web, its deploys and domains. This can't be undone." />
      <Dialog container={root}>
        <DialogTrigger render={<Button data-variant="danger" />}>
          <Icon name="trash" />
          Delete project
        </DialogTrigger>
        <DialogBackdrop />
        <DialogContent className="grid gap-4">
          <div>
            <DialogTitle>Delete northwind-web?</DialogTitle>
            <DialogDescription>Type the project name to confirm. Deploys stop serving at once.</DialogDescription>
          </div>
          <Input aria-label="Project name" placeholder="northwind-web" />
          <div className="flex justify-end gap-2">
            <Button data-variant="ghost">Cancel</Button>
            <Button data-variant="primary">Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export function Feedback() {
  return (
    <Card>
      <Head title="How was the deploy?" text="Tell us what slowed you down." />
      <SegmentedControl aria-label="Rating" defaultValue="good" className="w-full">
        <SegmentedControlIndicator />
        <SegmentedControlItem value="bad">Rough</SegmentedControlItem>
        <SegmentedControlItem value="ok">Fine</SegmentedControlItem>
        <SegmentedControlItem value="good">Smooth</SegmentedControlItem>
      </SegmentedControl>
      <Textarea placeholder="Anything we could do better?" />
      <div className="flex items-center justify-between gap-2">
        <span data-slot="caption">Goes to the platform team.</span>
        <Button data-variant="primary" data-size="sm">
          <Icon name="send" />
          Send
        </Button>
      </div>
    </Card>
  );
}

export function Activity() {
  const rows = [
    { i: "MO", who: "Maya Okafor", what: "deployed northwind-web", when: "2m", kind: "deploy" },
    { i: "JL", who: "Jun Li", what: "commented on Checkout", when: "18m", kind: "people" },
    { i: "SR", who: "Sam Rivera", what: "rolled back api to v2.4.1", when: "1h", kind: "deploy" },
    { i: "AK", who: "Aiko Kato", what: "invited 3 members", when: "3h", kind: "people" },
  ];
  const list = (k?: string) => (
    <ul className="grid gap-3.5">
      {rows
        .filter((r) => !k || r.kind === k)
        .map((p) => (
          <li key={p.what} className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{p.i}</AvatarFallback>
            </Avatar>
            <p className="m-0 min-w-0 flex-1 leading-snug">
              <span className="font-medium">{p.who}</span> <span data-slot="caption" className="inline">{p.what}</span>
            </p>
            <span data-slot="caption" className="tabular-nums">
              {p.when}
            </span>
          </li>
        ))}
    </ul>
  );
  return (
    <Card>
      <Head title="Activity" />
      <Tabs defaultValue="all" className="grid gap-4">
        <TabsList aria-label="Activity" className="w-full">
          <TabsIndicator />
          <TabsTab value="all">All</TabsTab>
          <TabsTab value="deploy">Deploys</TabsTab>
          <TabsTab value="people">People</TabsTab>
        </TabsList>
        <TabsPanel value="all">{list()}</TabsPanel>
        <TabsPanel value="deploy">{list("deploy")}</TabsPanel>
        <TabsPanel value="people">{list("people")}</TabsPanel>
      </Tabs>
    </Card>
  );
}

export function Usage() {
  const rows: [string, number, string][] = [
    ["Bandwidth", 72, "720 GB of 1 TB"],
    ["Builds", 38, "190 of 500 min"],
    ["Edge requests", 91, "9.1M of 10M"],
  ];
  return (
    <Card>
      <Head title="Usage" text="Resets in 9 days." aside={<span data-slot="badge" data-tone="bad">91%</span>} />
      <div className="grid gap-3">
        {rows.map(([l, v, t], i) => (
          <div key={l} className="grid gap-1.5">
            <div className="flex items-baseline justify-between">
              <span data-slot="label">{l}</span>
              <span data-slot="caption" className="tabular-nums">
                {t}
              </span>
            </div>
            <div style={{ height: 6, borderRadius: "calc(3px * var(--t-round))", background: "var(--t-well)", overflow: "hidden" }}>
              <div style={{ width: `${v}%`, height: "100%", background: `var(--t-chart-${i + 1})`, borderRadius: "inherit" }} />
            </div>
          </div>
        ))}
      </div>
      <Button data-size="sm" className="self-start">
        <Icon name="rocket" />
        Upgrade
      </Button>
    </Card>
  );
}
