"use client";

import { Button } from "@ui-sdk/react/button";
import { Calendar, CalendarDay, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarWeekday, CalendarWeekdays, CalendarWeeks } from "@ui-sdk/react/calendar";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuShortcut, MenuTrigger } from "@ui-sdk/react/menu";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@ui-sdk/react/progress";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui-sdk/react/slider";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Textarea } from "@ui-sdk/react/textarea";
import { useState } from "react";
import { Icon, type IconName } from "../icons";
import { Bars, Card, Donut, Head, Line, useRoot } from "./kit";
import { PayCard } from "./pay-card";

function Pick({ label, items, value }: { label: string; items: [string, string][]; value: string }) {
  const root = useRoot();
  return (
    <Select defaultValue={value} container={root}>
      <div className="grid gap-1.5">
        <span data-slot="label">{label}</span>
        <SelectTrigger>
          <SelectValue />
          <Icon name="chevronsUpDown" />
        </SelectTrigger>
      </div>
      <SelectContent>
        {items.map(([v, l]) => (
          <SelectItem key={v} value={v}>
            <SelectItemText>{l}</SelectItemText>
            <SelectItemIndicator>
              <Icon name="check" size={15} />
            </SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const SERIES = {
  "6m": [
    [420, 380, 510, 460, 620, 580],
    [120, 160, 140, 210, 180, 240],
  ],
  "1y": [
    [300, 340, 280, 390, 420, 380, 510, 460, 620, 580, 640, 700],
    [90, 110, 80, 130, 120, 160, 140, 210, 180, 240, 220, 260],
  ],
  all: [
    [120, 180, 240, 300, 380, 460, 520, 610, 700],
    [40, 60, 90, 120, 150, 180, 210, 240, 260],
  ],
};

export function Contributions() {
  const [range, setRange] = useState<keyof typeof SERIES>("1y");
  const total = SERIES[range].flat().reduce((a, b) => a + b, 0);
  return (
    <Card>
      <Head title="Contribution History" text="You and your employer, per month." />
      <div className="flex items-end justify-between gap-3">
        <p data-slot="figure">${total.toLocaleString("en-US")}</p>
        <span data-slot="badge" data-tone="good">
          +18.2%
        </span>
      </div>
      <Bars data={SERIES[range]} stacked height={104} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-4" data-slot="caption">
          <span className="inline-flex items-center gap-1.5">
            <i data-dot="1" /> You
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i data-dot="2" /> Employer
          </span>
        </div>
        <SegmentedControl aria-label="Range" value={range} onValueChange={(v) => setRange(v as keyof typeof SERIES)}>
          <SegmentedControlIndicator />
          <SegmentedControlItem value="6m">6M</SegmentedControlItem>
          <SegmentedControlItem value="1y">1Y</SegmentedControlItem>
          <SegmentedControlItem value="all">All</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </Card>
  );
}

export function Payout() {
  return (
    <Card>
      <Head title="Payout Threshold" text="We pay out once your balance passes this." />
      <Pick
        label="Method"
        value="bank"
        items={[
          ["bank", "Bank transfer"],
          ["card", "Debit card"],
          ["wallet", "Wallet"],
        ]}
      />
      <Slider defaultValue={250} min={50} max={1000} step={25} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}>
        <div className="flex items-baseline justify-between">
          <span data-slot="label">Minimum</span>
          <SliderValue />
        </div>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label="Minimum payout" />
          </SliderTrack>
        </SliderControl>
      </Slider>
      <Field>
        <FieldLabel>Note for your accountant</FieldLabel>
        <Textarea placeholder="Optional" />
      </Field>
      <div className="flex justify-end gap-2">
        <Button>Reset</Button>
        <Button data-variant="primary">Save</Button>
      </div>
    </Card>
  );
}

export function Savings() {
  const goals: [string, number, string][] = [
    ["Emergency fund", 82, "$8,200 of $10,000"],
    ["New laptop", 46, "$1,150 of $2,500"],
    ["Japan, spring", 23, "$1,380 of $6,000"],
  ];
  return (
    <Card>
      <Head title="Savings Targets" text="Three goals, on track for June." aside={<Button data-size="sm">Add</Button>} />
      <div className="grid gap-4">
        {goals.map(([name, v, of]) => (
          <Progress key={name} value={v}>
            <ProgressLabel>{name}</ProgressLabel>
            <ProgressValue />
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
            <span data-slot="caption" style={{ gridColumn: "1 / -1" }}>
              {of}
            </span>
          </Progress>
        ))}
      </div>
    </Card>
  );
}

const TX: { icon: IconName; who: string; when: string; amount: number; tone?: string }[] = [
  { icon: "cart", who: "Corner Grocer", when: "Today, 9:41", amount: -42.18 },
  { icon: "bank", who: "Salary, Northwind", when: "Yesterday", amount: 4820 },
  { icon: "bolt", who: "City Power", when: "Dec 4", amount: -96.4 },
  { icon: "gift", who: "Refund, Lumen Books", when: "Dec 3", amount: 24.99 },
  { icon: "phone", who: "Mobile plan", when: "Dec 1", amount: -35 },
];
const money = (n: number) => `${n < 0 ? "−" : "+"}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

export function Transactions() {
  return (
    <Card>
      <Head title="Recent Transactions" aside={<Button data-variant="ghost" data-size="sm">View all</Button>} />
      <ul data-slot="list">
        {TX.map((t, i) => (
          <li key={t.who}>
            <span data-slot="icon-tile" data-ink-tone={String((i % 6) + 1)}>
              <Icon name={t.icon} />
            </span>
            <span className="grid min-w-0 flex-1">
              <span className="truncate font-medium">{t.who}</span>
              <span data-slot="caption">{t.when}</span>
            </span>
            <span className="tabular-nums" data-slot={t.amount > 0 ? "up" : undefined}>
              {money(t.amount)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Transfer() {
  return (
    <Card>
      <Head title="Transfer Funds" text="Between your own accounts. No fee." />
      <Pick
        label="From"
        value="checking"
        items={[
          ["checking", "Everyday ·· 4821"],
          ["savings", "Savings ·· 0937"],
          ["joint", "Joint ·· 2210"],
        ]}
      />
      <Field>
        <FieldLabel>Amount</FieldLabel>
        <Input inputMode="decimal" defaultValue="1,200.00" />
        <FieldDescription>Available: $6,412.50</FieldDescription>
      </Field>
      <RadioGroup aria-label="Speed" defaultValue="standard" className="grid gap-2.5">
        {[
          ["standard", "Standard", "1–2 business days", "Free"],
          ["instant", "Instant", "Within minutes", "$1.50"],
        ].map(([v, l, t, p]) => (
          <label key={v} className="flex items-center gap-3">
            <Radio value={v}>
              <RadioIndicator />
            </Radio>
            <span className="grid flex-1">
              <span data-slot="label">{l}</span>
              <span data-slot="caption">{t}</span>
            </span>
            <span data-slot="caption" className="tabular-nums">
              {p}
            </span>
          </label>
        ))}
      </RadioGroup>
      <Button data-variant="primary" data-block>
        <Icon name="send" />
        Transfer $1,200.00
      </Button>
    </Card>
  );
}

export function ConnectBank() {
  return (
    <Card className="items-center text-center">
      <span data-slot="icon-tile" data-tone="accent" style={{ width: "calc(var(--t-control) * 1.3)", height: "calc(var(--t-control) * 1.3)" }}>
        <Icon name="bank" size={20} />
      </span>
      <div className="grid gap-1">
        <h3 data-slot="card-title">Connect a bank</h3>
        <p data-slot="card-description">Link an account to see every balance in one place. Read-only, and you can disconnect any time.</p>
      </div>
      <div className="flex gap-2">
        <Button data-variant="ghost">Learn more</Button>
        <Button data-variant="primary">Connect</Button>
      </div>
    </Card>
  );
}

export function Upcoming() {
  return (
    <Card>
      <Head title="Upcoming Payments" text="Pick a range to see what's due." />
      <Calendar mode="range" defaultValue={["2026-12-14", "2026-12-19"]}>
        <CalendarPrevious aria-label="Previous month">
          <Icon name="chevronLeft" />
        </CalendarPrevious>
        <CalendarHeading />
        <CalendarNext aria-label="Next month">
          <Icon name="chevronRight" />
        </CalendarNext>
        <CalendarGrid>
          <CalendarWeekdays>{(i) => <CalendarWeekday index={i} />}</CalendarWeekdays>
          <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} />}</CalendarWeeks>
        </CalendarGrid>
      </Calendar>
      <hr data-slot="separator" />
      <ul data-slot="list">
        {[
          ["Rent", "Dec 15", "$1,850.00"],
          ["Studio membership", "Dec 18", "$64.00"],
        ].map(([w, d, a]) => (
          <li key={w}>
            <span className="grid flex-1">
              <span className="font-medium">{w}</span>
              <span data-slot="caption">{d}</span>
            </span>
            <span className="tabular-nums">{a}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Alerts() {
  const rows: [string, string, boolean][] = [
    ["Large purchases", "Anything over $500.", true],
    ["Low balance", "When Everyday drops under $200.", true],
    ["Weekly summary", "Mondays at 8:00.", false],
    ["Card declined", "Always on for your safety.", true],
  ];
  return (
    <Card>
      <Head title="Alerts" text="Where we should tap your shoulder." />
      <div className="grid gap-3.5">
        {rows.map(([l, t, on], i) => (
          <label key={l} className="flex items-start gap-3">
            <Checkbox defaultChecked={on} disabled={i === 3} className="mt-0.5">
              <CheckboxIndicator>
                <Icon name="check" size={12} strokeWidth={3} />
              </CheckboxIndicator>
            </Checkbox>
            <span className="grid">
              <span data-slot="label">{l}</span>
              <span data-slot="caption">{t}</span>
            </span>
          </label>
        ))}
      </div>
    </Card>
  );
}

export function CardBalance() {
  const root = useRoot();
  const [frozen, setFrozen] = useState(false);
  return (
    <Card>
      <Head
        title="Card Balance"
        text="Everyday ·· 4821"
        aside={
          <Menu container={root}>
            <MenuTrigger aria-label="Card actions" data-size="icon" style={{ width: "calc(var(--t-control) * 0.85)", height: "calc(var(--t-control) * 0.85)", padding: 0 }}>
              <Icon name="more" />
            </MenuTrigger>
            <MenuContent>
              <MenuItem value="details">
                <Icon name="eye" /> Show details
                <MenuShortcut>⌘D</MenuShortcut>
              </MenuItem>
              <MenuItem value="limits">
                <Icon name="sliders" /> Spending limits
              </MenuItem>
              <MenuItem value="pin">
                <Icon name="key" /> Change PIN
              </MenuItem>
              <MenuItem value="wallet">
                <Icon name="wallet" /> Add to wallet
              </MenuItem>
              <MenuSeparator />
              <MenuItem value="report" data-variant="danger">
                <Icon name="warning" /> Report lost
              </MenuItem>
            </MenuContent>
          </Menu>
        }
      />
      <PayCard frozen={frozen} />
      <label className="flex items-center justify-between gap-3">
        <span className="grid">
          <span data-slot="label">Freeze card</span>
          <span data-slot="caption">Blocks new purchases instantly.</span>
        </span>
        <Switch checked={frozen} onCheckedChange={(v) => setFrozen(!!v)}>
          <SwitchThumb />
        </Switch>
      </label>
    </Card>
  );
}

export function Spending() {
  const cats: [string, number][] = [
    ["Housing", 1850],
    ["Groceries", 612],
    ["Transport", 284],
    ["Dining", 341],
    ["Other", 220],
  ];
  const total = cats.reduce((s, [, v]) => s + v, 0);
  return (
    <Card>
      <Head title="Spending" text="November, by category." />
      <div className="flex items-center gap-5">
        <div className="relative grid place-items-center">
          <Donut data={cats.map(([, v]) => v)} size={124} />
          <span className="absolute grid text-center">
            <span data-slot="figure" data-size="sm">
              ${(total / 1000).toFixed(1)}k
            </span>
          </span>
        </div>
        <ul className="grid flex-1 gap-2">
          {cats.map(([l, v], i) => (
            <li key={l} className="flex items-center gap-2">
              <i data-dot={String(i + 1)} />
              <span className="flex-1">{l}</span>
              <span data-slot="caption" className="tabular-nums">
                {Math.round((v / total) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function Holdings() {
  const rows: [string, string, number[], string, boolean][] = [
    ["VTI", "Total Market", [10, 12, 11, 14, 13, 16, 18, 17, 20], "+4.2%", true],
    ["VXUS", "International", [12, 11, 13, 12, 11, 10, 12, 11, 10], "−1.1%", false],
    ["BND", "Bonds", [10, 10, 11, 10, 11, 11, 12, 11, 12], "+0.6%", true],
  ];
  return (
    <Card>
      <Head title="Holdings" text="$48,210.32 across 3 funds." />
      <ul data-slot="list">
        {rows.map(([t, n, d, ch, up], i) => (
          <li key={t}>
            <span className="grid w-20">
              <span className="font-medium">{t}</span>
              <span data-slot="caption">{n}</span>
            </span>
            <span className="min-w-0 flex-1">
              <Line data={d} height={28} series={i + 1} fill={false} />
            </span>
            <span data-slot="badge" data-tone={up ? "good" : "bad"}>
              {ch}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Averaging() {
  return (
    <Card>
      <span data-slot="kicker">Strategy</span>
      <h3 data-slot="heading">Dollar-cost averaging</h3>
      <p data-slot="card-description">Buy a fixed amount every month, whatever the price. You buy more when it&apos;s cheap and less when it&apos;s dear, and you never have to time the market.</p>
      <div className="flex items-end justify-between gap-3">
        <div className="grid">
          <span data-slot="caption">Every month</span>
          <span data-slot="figure" data-size="sm">
            $500
          </span>
        </div>
        <Button data-variant="primary">
          <Icon name="refresh" />
          Set it up
        </Button>
      </div>
    </Card>
  );
}

export function Balance() {
  return (
    <Card>
      <Head title="Net Worth" aside={<span data-slot="badge" data-tone="accent">Live</span>} />
      <p data-slot="figure">$128,940</p>
      <Line data={[62, 64, 63, 68, 71, 70, 76, 80, 79, 86, 90, 94, 93, 99]} height={56} />
      <p data-slot="caption">
        <span data-slot="up">+$4,212</span> this month
      </p>
    </Card>
  );
}
