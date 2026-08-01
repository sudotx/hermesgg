import { Outlet } from "react-router-dom";
import MobileTabBar from "./MobileTabBar";
import Sidebar from "./Sidebar";

export default function AppLayout() {
	return (
		<div className="flex h-[100dvh] overflow-hidden bg-hg-bg text-hg-text">
			<Sidebar />
			{/* Phone: the bottom padding reserves the tab bar, so `h-full` children
			    (the game screens) end exactly above it and never scroll the page. */}
			<main className="custom-scrollbar min-w-0 flex-1 overflow-y-auto pb-[calc(64px+max(env(safe-area-inset-bottom),12px))] lg:pb-0">
				<Outlet />
			</main>
			<MobileTabBar />
		</div>
	);
}
