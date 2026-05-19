"use client";

import { useState, useEffect } from "react";
import axios from "@/lib/axios";
import { Heart, Package, Briefcase, Layers } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ListingCard } from "@/components/dashboard/ListingCard";
import { ServiceCard } from "@/components/services/ServiceCard";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { DashboardButton } from "@/components/dashboard/DashboardButton";
import Link from "next/link";

interface Favorite {
  _id: string;
  listingId?: any;
  serviceId?: any;
  createdAt: string;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"listings" | "services">("listings");

  const fetchFavorites = async () => {
    try {
      const { data } = await axios.get("/favorites");
      setFavorites(data.data);
    } catch (error) {
      console.error("Failed to fetch favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const favoriteListings = favorites.filter(fav => fav.listingId != null);
  const favoriteServices = favorites.filter(fav => fav.serviceId != null);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="py-20 flex flex-col items-center justify-center gap-4">
          <div className="w-10 h-10 border-3 border-outline-subtle border-t-primary rounded-full animate-spin" />
          <p className="text-on-surface-muted font-medium">Loading your favorites...</p>
        </div>
      );
    }

    const currentItems = activeTab === "listings" ? favoriteListings : favoriteServices;

    if (currentItems.length === 0) {
      return (
        <DashboardCard padding="lg" className="text-center flex flex-col items-center gap-4 py-20 mt-8">
          <div className="w-20 h-20 rounded-full bg-white/3 flex items-center justify-center mb-4 text-on-surface-muted/30 shadow-inner">
            <Heart size={40} />
          </div>
          <h2 className="text-xl font-extrabold text-white">No favorites yet</h2>
          <p className="text-on-surface-muted text-sm max-w-xs mx-auto mb-6">
            Explore the {activeTab === "listings" ? "Marketplace" : "Skill Hub"} and save items you love by clicking the heart icon.
          </p>
          <Link href={activeTab === "listings" ? "/marketplace" : "/services"}>
            <DashboardButton variant="gradient" size="lg">
              Explore {activeTab === "listings" ? "Marketplace" : "Services"}
            </DashboardButton>
          </Link>
        </DashboardCard>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
        {currentItems.map((fav) => {
          if (activeTab === "listings" && fav.listingId) {
            return <ListingCard key={fav._id} {...fav.listingId} />;
          }
          if (activeTab === "services" && fav.serviceId) {
            return <ServiceCard key={fav._id} {...fav.serviceId} />;
          }
          return null;
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in pb-12">
      <DashboardHeader 
        title="Your" 
        gradientTitle="Favorites"
        subtitle="Keep track of the items and services you love."
      />

      <div className="flex items-center gap-2 border-b border-outline-variant">
        <button
          onClick={() => setActiveTab("listings")}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-extrabold transition-all border-b-2 ${
            activeTab === "listings"
              ? "border-primary text-primary bg-primary/5"
              : "border-transparent text-on-surface-muted hover:text-white hover:bg-white/5"
          }`}
        >
          <Package size={18} />
          <span>Saved Items</span>
          <span className="ml-2 px-2 py-0.5 rounded-full bg-white/10 text-[10px]">
            {favoriteListings.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("services")}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-extrabold transition-all border-b-2 ${
            activeTab === "services"
              ? "border-secondary text-secondary bg-secondary/5"
              : "border-transparent text-on-surface-muted hover:text-white hover:bg-white/5"
          }`}
        >
          <Briefcase size={18} />
          <span>Saved Services</span>
          <span className="ml-2 px-2 py-0.5 rounded-full bg-white/10 text-[10px]">
            {favoriteServices.length}
          </span>
        </button>
      </div>

      {renderContent()}
    </div>
  );
}
