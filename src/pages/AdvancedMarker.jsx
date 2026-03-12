import { useEffect } from "react";

export default function AdvancedMarker({ map, position, onDragEnd }) {
  useEffect(() => {
    if (!map || !position) return;

    const marker = new google.maps.marker.AdvancedMarkerElement({
      map,
      position,
      gmpDraggable: true,
    });

    const dragendListener = marker.addListener("dragend", (event) => {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();
      onDragEnd({ lat, lng });
    });

    return () => {
      google.maps.event.removeListener(dragendListener);
      marker.map = null;
    };
  }, [map, position, onDragEnd]);

  return null;
}
