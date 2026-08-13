"use client";

import TestimonialsSlider, { 
  type TestimonialsSliderProps, 
  type TestimonialItem 
} from "./slider/TestimonialsSlider";
import CampusSlider, { 
  type CampusSliderProps, 
  type CampusItem 
} from "./slider/CampusSlider";

// Props para variante testimonials
interface TestimonialsVariantProps extends Omit<TestimonialsSliderProps, 'items'> {
  variant: "testimonials";
  items: TestimonialItem[];
}

// Props para variante campus
interface CampusVariantProps extends Omit<CampusSliderProps, 'items'> {
  variant: "campus";
  items: CampusItem[];
}

// Union type para todas las variantes
export type SliderProps = TestimonialsVariantProps | CampusVariantProps;

// Re-exportar tipos
export type { TestimonialItem, CampusItem };

/**
 * Componente Slider principal que delega a las variantes específicas
 * Similar a cómo Hero delega a HeroImageMedia, HeroVideoMedia, etc.
 */
export default function Slider(props: SliderProps) {
  if (props.variant === "testimonials") {
    return <TestimonialsSlider {...props} />;
  }

  if (props.variant === "campus") {
    return <CampusSlider {...props} />;
  }

  return null;
}
