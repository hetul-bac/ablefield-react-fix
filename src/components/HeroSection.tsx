import { ImageWithFallback } from "./figma/ImageWithFallback";

interface HeroSectionProps {
  imageUrl: string;
}

export function HeroSection({ imageUrl }: HeroSectionProps) {
  return (
    <div className='relative w-full max-w-lg'>
      {/* Illustration with visual guidance */}
      <div className='relative'>
        {/* Decorative elements that guide eye to CTA */}
        <div className='absolute -top-4 -right-4 w-24 h-24 bg-action/10 rounded-full blur-3xl'></div>
        <div className='absolute -bottom-4 -left-4 w-32 h-32 bg-brand-teal/10 rounded-full blur-3xl'></div>

        <div className='relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white'>
          <ImageWithFallback
            src={imageUrl}
            alt='Web accessibility testing illustration'
            className='w-full h-auto object-cover'
          />

          {/* Overlay with brand colors */}
          <div className='absolute inset-0 bg-gradient-to-br from-brand-blue/10 via-transparent to-brand-teal/10'></div>
        </div>

        {/* Floating stats/trust elements */}
        <div className='absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-xl shadow-xl px-6 py-3 border border-border flex items-center gap-6'>
          <div className='text-center'>
            <div className='text-2xl text-brand-blue'>100K+</div>
            <div className='text-xs text-muted-foreground'>Scans Daily</div>
          </div>
          <div className='w-px h-10 bg-border'></div>
          <div className='text-center'>
            <div className='text-2xl text-action'>Free</div>
            <div className='text-xs text-muted-foreground'>No Signup</div>
          </div>
        </div>
      </div>
    </div>
  );
}
