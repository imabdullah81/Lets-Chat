"use client";

import { useState, useEffect } from "react";
import axios from "@/lib/axios";
import { useAuth } from "@/hooks/useAuth";

export function useFavorites(type: "listing" | "service", id: string) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const checkFavoriteStatus = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      
      try {
        const { data } = await axios.get(`/favorites/check/${type}/${id}`);
        setIsFavorited(data.isFavorited);
      } catch (error) {
        console.error("Failed to check favorite status:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      checkFavoriteStatus();
    }
  }, [id, type, user]);

  const toggleFavorite = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!user) return;

    // Optimistic UI update
    const previousState = isFavorited;
    setIsFavorited(!isFavorited);

    try {
      const { data } = await axios.post("/favorites/toggle", { type, id });
      // Ensure state matches server response
      setIsFavorited(data.isFavorited);
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
      // Revert on failure
      setIsFavorited(previousState);
    }
  };

  return { isFavorited, toggleFavorite, isLoading };
}
