"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type ChartItem = {
  name: string;
  count: number;
};

type DashboardChartsProps = {
  leadsByStatus: ChartItem[];
  leadsByWeek?: ChartItem[];
};

const chartConfig = {
  count: {
    label: "Leads",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const PIE_COLORS = [
  "#3B82F6", 
  "#22C55E", 
  "#F59E0B", 
  "#EF4444", 
  "#8B5CF6", 
  "#EC4899", 
  "#06B6D4", 
  "#F97316", 
];

const BAR_COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#F59E0B",
  "#22C55E",
  "#06B6D4",
  "#6366F1",
];

export default function DashboardCharts({
  leadsByStatus,
  leadsByWeek = [],
}: DashboardChartsProps) {
  const pieData = leadsByStatus.filter((item) => item.count > 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-blue-700">Leads by Status</CardTitle>
          <CardDescription>
            Distribution of leads across different statuses
          </CardDescription>
        </CardHeader>

        <CardContent>
          {pieData.length === 0 ? (
            <p className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
              No data yet
            </p>
          ) : (
            <ChartContainer
              config={chartConfig}
              className="mx-auto h-[280px] w-full"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent nameKey="name" hideLabel />}
                />

                <Pie
                  data={pieData}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="#ffffff"
                  strokeWidth={2}
                  label={({ value }) => value}
                >
                  {pieData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>

                <ChartLegend content={<ChartLegendContent nameKey="name" />} />
              </PieChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-blue-700">Weekly Leads</CardTitle>
          <CardDescription>
            Number of leads created in the recent weeks
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ChartContainer
            config={chartConfig}
            className="h-[280px] w-full"
          >
            <BarChart data={leadsByWeek}>
              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={{ stroke: "#1D4ED8" }}
                tickMargin={10}
                tick={{ fill: "#1D4ED8" }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={{ stroke: "#1D4ED8" }}
                tick={{ fill: "#1D4ED8" }}
              />

              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />

              <Bar dataKey="count" radius={4}>
                {leadsByWeek.map((_, index) => (
                  <Cell
                    key={index}
                    fill={BAR_COLORS[index % BAR_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}