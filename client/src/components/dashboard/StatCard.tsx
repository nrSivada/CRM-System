import Link from "next/link";

import {  Card,  CardContent,  CardHeader,  CardTitle,} from "@/components/ui/card";

import { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: number;
  icon: LucideIcon;
  description: string;
  href?: string;
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  href,
}: StatCardProps) {
  const card = (
    <Card
      className={
        href
          ? "h-full min-w-0 transition-colors  bg-blue-700"
          : "h-full min-w-0"
      }
    >
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pb-2 sm:px-6">
        <CardTitle className="truncate text-xs font-medium text-white sm:text-sm">
          {title}
        </CardTitle>

        <Icon className="size-4 shrink-0 text-white sm:size-5" />
      </CardHeader>

      <CardContent className="px-3 sm:px-6">
        <div className="text-lg font-bold text-white">
          {value}
        </div>

        <p className="text-xs text-white">
          {description}
        </p>
      </CardContent>
    </Card>
  );

  if (!href) {
    return card;
  }

  return (
    <Link href={href} className="block min-w-0">
      {card}
    </Link>
  );
}