"use client";

import { cn } from "@/lib/utils";
import type { Session } from "next-auth";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { Button } from "./ui/button";
import CustomLink from "./ui/custom-link";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	navigationMenuTriggerStyle,
} from "./ui/navigation-menu";

export function MainNav() {
	return (
		<div className="flex items-center gap-4">
			<CustomLink href="/">
				<Button variant="ghost" className="p-0">
					<Image src="/logo.png" alt="Home" width="32" height="32" className="min-w-8" />
				</Button>
			</CustomLink>
			<NavigationMenu>
				<NavigationMenuList>
					<NavigationMenuItem>
						<NavigationMenuTrigger className="px-2">Server Side</NavigationMenuTrigger>
						<NavigationMenuContent>
							<ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
								{[
									{
										href: "/server-example",
										title: "RSC Example",
										description: "Protecting React Server Component.",
									},
									{
										href: "/middleware-example",
										title: "Middleware Example",
										description: "Using Middleware to protect pages & APIs.",
									},
									{
										href: "/api-example",
										title: "Route Handler Example",
										description: "Getting the session inside an API Route.",
									},
								].map((item) => (
									<ListItem key={item.href} href={item.href} title={item.title}>
										{item.description}
									</ListItem>
								))}
							</ul>
						</NavigationMenuContent>
					</NavigationMenuItem>
					<NavigationMenuItem>
						<NavigationMenuLink href="/client-example" className={navigationMenuTriggerStyle()}>
							Client Side
						</NavigationMenuLink>
					</NavigationMenuItem>
				</NavigationMenuList>
			</NavigationMenu>
		</div>
	);
}

const ListItem = React.forwardRef<React.ElementRef<"a">, React.ComponentPropsWithoutRef<"a">>(
	({ className, title, children, ...props }, ref) => {
		return (
			<li>
				<NavigationMenuLink asChild>
					<a
						ref={ref}
						className={cn(
							"hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors",
							className
						)}
						{...props}
					>
						<div className="text-sm font-medium leading-none">{title}</div>
						<p className="text-muted-foreground line-clamp-2 text-sm leading-snug">{children}</p>
					</a>
				</NavigationMenuLink>
			</li>
		);
	}
);
ListItem.displayName = "ListItem";
