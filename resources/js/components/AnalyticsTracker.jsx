import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { initGa4, trackPageView } from '../utils/analytics';

export default function AnalyticsTracker() {
  const location = useLocation();
  const [measurementId, setMeasurementId] = useState(null);

  useEffect(() => {
    axios
      .get('/api/site-config')
      .then((res) => {
        const id = res.data?.ga4_measurement_id;
        if (id) {
          initGa4(id);
          setMeasurementId(id);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!measurementId) return;
    const fullPath = `${location.pathname}${location.search}`;
    const timer = setTimeout(() => {
      trackPageView(fullPath, document.title);
    }, 50);

    return () => clearTimeout(timer);
  }, [measurementId, location.pathname, location.search]);

  return null;
}