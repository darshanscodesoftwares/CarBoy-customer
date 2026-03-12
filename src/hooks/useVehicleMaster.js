import { useState, useEffect } from "react";
import api from "../services/api";

export function useVehicleMaster() {
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [loadingBrands, setLoadingBrands] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      setLoadingBrands(true);
      setError("");

      const res = await api.get("/api/customer/vehicle-master/brands");

      setBrands(res.data.data || []);
    } catch (err) {
      console.error("Error fetching brands:", err);
      setError("Failed to load vehicle brands");
    } finally {
      setLoadingBrands(false);
    }
  };

  const fetchModels = async (brandId) => {
    if (!brandId) {
      setModels([]);
      return;
    }

    try {
      setLoadingModels(true);
      setError("");

      const res = await api.get(`/api/customer/vehicle-master/brands/${brandId}/models`);

      setModels(res.data.data || []);
    } catch (err) {
      console.error("Error fetching models:", err);
      setError("Failed to load vehicle models");
      setModels([]);
    } finally {
      setLoadingModels(false);
    }
  };

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: currentYear - 1994 }, (_, i) => currentYear - i);
  };

  return {
    brands,
    models,
    loadingBrands,
    loadingModels,
    error,
    fetchModels,
    getYearOptions,
  };
}