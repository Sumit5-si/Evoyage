'use client';
import React, {
  memo,
  ReactNode,
  useState,
  ChangeEvent,
  FormEvent,
  useEffect,
  useRef,
  forwardRef,
} from 'react';
import {
  motion,
  useAnimation,
  useInView,
  useMotionTemplate,
  useMotionValue,
} from 'motion/react';
import { Eye, EyeOff, Zap, ShieldCheck, Navigation, BatteryCharging, Server, Sparkles, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// ==================== Input Component ====================

const Input = memo(
  forwardRef(function Input(
    { className, type, ...props }: React.InputHTMLAttributes<HTMLInputElement>,
    ref: React.ForwardedRef<HTMLInputElement>
  ) {
    const radius = 100; // Radius of hover glow effect
    const [visible, setVisible] = useState(false);

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    function handleMouseMove({
      currentTarget,
      clientX,
      clientY,
    }: React.MouseEvent<HTMLDivElement>) {
      const { left, top } = currentTarget.getBoundingClientRect();

      mouseX.set(clientX - left);
      mouseY.set(clientY - top);
    }

    return (
      <motion.div
        style={{
          background: useMotionTemplate`
        radial-gradient(
          ${visible ? radius + 'px' : '0px'} circle at ${mouseX}px ${mouseY}px,
          #659287,
          transparent 80%
        )
      `,
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        className='group/input rounded-xl p-[2px] transition duration-300'
      >
        <input
          type={type}
          className={cn(
            `flex h-10 w-full rounded-lg border border-[#B1D3B9] bg-[#F7FAF5] px-3.5 py-2 text-sm text-[#1F2925] shadow-xs transition duration-300 group-hover/input:shadow-none placeholder:text-[#8FA59B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#659287] focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50`,
            className
          )}
          ref={ref}
          {...props}
        />
      </motion.div>
    );
  })
);

Input.displayName = 'Input';

// ==================== BoxReveal Component ====================

type BoxRevealProps = {
  children: ReactNode;
  width?: string;
  boxColor?: string;
  duration?: number;
  overflow?: string;
  position?: string;
  className?: string;
};

const BoxReveal = memo(function BoxReveal({
  children,
  width = 'fit-content',
  boxColor,
  duration,
  overflow = 'hidden',
  position = 'relative',
  className,
}: BoxRevealProps) {
  const mainControls = useAnimation();
  const slideControls = useAnimation();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      slideControls.start('visible');
      mainControls.start('visible');
    } else {
      slideControls.start('hidden');
      mainControls.start('hidden');
    }
  }, [isInView, mainControls, slideControls]);

  return (
    <section
      ref={ref}
      style={{
        position: position as
          | 'relative'
          | 'absolute'
          | 'fixed'
          | 'sticky'
          | 'static',
        width,
        overflow,
      }}
      className={className}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 35 },
          visible: { opacity: 1, y: 0 },
        }}
        initial='hidden'
        animate={mainControls}
        transition={{ duration: duration ?? 0.45, delay: 0.15 }}
      >
        {children}
      </motion.div>
      <motion.div
        variants={{ hidden: { left: 0 }, visible: { left: '100%' } }}
        initial='hidden'
        animate={slideControls}
        transition={{ duration: duration ?? 0.45, ease: 'easeIn' }}
        style={{
          position: 'absolute',
          top: 2,
          bottom: 2,
          left: 0,
          right: 0,
          zIndex: 20,
          background: boxColor ?? '#659287',
          borderRadius: 6,
        }}
      />
    </section>
  );
});

// ==================== Ripple Component ====================

type RippleProps = {
  mainCircleSize?: number;
  mainCircleOpacity?: number;
  numCircles?: number;
  className?: string;
};

const Ripple = memo(function Ripple({
  mainCircleSize = 180,
  mainCircleOpacity = 0.22,
  numCircles = 8,
  className = '',
}: RippleProps) {
  return (
    <section
      className={`absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden
        [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)] ${className}`}
    >
      {Array.from({ length: numCircles }, (_, i) => {
        const size = mainCircleSize + i * 55;
        const opacity = mainCircleOpacity - i * 0.025;
        const animationDelay = `${i * 0.1}s`;
        const borderStyle = i % 2 === 0 ? 'solid' : 'dashed';

        return (
          <span
            key={i}
            className='absolute rounded-full border'
            style={{
              width: `${size}px`,
              height: `${size}px`,
              opacity: Math.max(0.04, opacity),
              animationDelay: animationDelay,
              borderStyle: borderStyle,
              borderWidth: '1.5px',
              borderColor: '#659287',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        );
      })}
    </section>
  );
});

// ==================== OrbitingCircles Component ====================

type OrbitingCirclesProps = {
  className?: string;
  children: ReactNode;
  reverse?: boolean;
  duration?: number;
  delay?: number;
  radius?: number;
  path?: boolean;
};

const OrbitingCircles = memo(function OrbitingCircles({
  className,
  children,
  reverse = false,
  duration = 20,
  delay = 10,
  radius = 50,
  path = true,
}: OrbitingCirclesProps) {
  return (
    <>
      {path && (
        <svg
          xmlns='http://www.w3.org/2000/svg'
          version='1.1'
          className='pointer-events-none absolute inset-0 size-full'
        >
          <circle
            className='stroke-[#B1D3B9]/40 stroke-1'
            cx='50%'
            cy='50%'
            r={radius}
            fill='none'
          />
        </svg>
      )}
      <section
        style={
          {
            '--duration': duration,
            '--radius': radius,
            '--delay': -delay,
          } as React.CSSProperties
        }
        className={cn(
          'absolute flex size-full transform-gpu animate-orbit items-center justify-center rounded-full',
          { '[animation-direction:reverse]': reverse },
          className
        )}
      >
        {children}
      </section>
    </>
  );
});

// ==================== TechOrbitDisplay (EV Mobility PS Icons) ====================

type IconConfig = {
  className?: string;
  duration?: number;
  delay?: number;
  radius?: number;
  path?: boolean;
  reverse?: boolean;
  component: () => React.ReactNode;
};

type TechnologyOrbitDisplayProps = {
  iconsArray: IconConfig[];
  text?: string;
  subText?: string;
};

const TechOrbitDisplay = memo(function TechOrbitDisplay({
  iconsArray,
  text = 'EVoyage AI',
  subText = 'Smart EV Corridor Router',
}: TechnologyOrbitDisplayProps) {
  return (
    <section className='relative flex h-full w-full min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-2xl'>
      
      {/* Central Brand Emblem */}
      <div className='relative z-10 flex flex-col items-center justify-center text-center space-y-1 p-4 bg-white/80 backdrop-blur-md rounded-2xl border border-[#B1D3B9] shadow-sm'>
        <div className='w-10 h-10 rounded-xl bg-[#659287] flex items-center justify-center text-white shadow-xs mb-1'>
          <Zap className='w-5 h-5 fill-current' />
        </div>
        <span className='text-2xl font-black tracking-tight text-[#1F2925]'>
          {text}
        </span>
        <span className='text-xs font-semibold text-[#659287] uppercase tracking-wider'>
          {subText}
        </span>
      </div>

      {iconsArray.map((icon, index) => (
        <OrbitingCircles
          key={index}
          className={icon.className}
          duration={icon.duration}
          delay={icon.delay}
          radius={icon.radius}
          path={icon.path}
          reverse={icon.reverse}
        >
          {icon.component()}
        </OrbitingCircles>
      ))}
    </section>
  );
});

// ==================== BottomGradient Component ====================

const BottomGradient = () => {
  return (
    <>
      <span className='group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-emerald-400 to-transparent' />
      <span className='group-hover/btn:opacity-100 blur-xs block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-[#659287] to-transparent' />
    </>
  );
};

// ==================== Label Component ====================

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  htmlFor?: string;
}

const Label = memo(function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        'text-xs font-bold text-[#1F2925] leading-none select-none flex items-center space-x-1',
        className
      )}
      {...props}
    />
  );
});

// ==================== AnimatedForm Component ====================

type FieldType = 'text' | 'email' | 'password';

type Field = {
  label: string;
  required?: boolean;
  type: FieldType;
  placeholder?: string;
  value?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

type AnimatedFormProps = {
  header: string;
  subHeader?: string;
  fields: Field[];
  submitButton: string;
  textVariantButton?: string;
  errorField?: string;
  fieldPerRow?: number;
  loading?: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  googleLogin?: string;
  onGoogleLogin?: () => void;
  onDemoLogin?: () => void;
  goTo?: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

type Errors = {
  [key: string]: string;
};

const AnimatedForm = memo(function AnimatedForm({
  header,
  subHeader,
  fields,
  submitButton,
  textVariantButton,
  errorField,
  fieldPerRow = 1,
  loading = false,
  onSubmit,
  googleLogin,
  onGoogleLogin,
  onDemoLogin,
  goTo,
}: AnimatedFormProps) {
  const [visible, setVisible] = useState<boolean>(false);
  const [errors, setErrors] = useState<Errors>({});

  const toggleVisibility = () => setVisible(!visible);

  const validateForm = (event: FormEvent<HTMLFormElement>) => {
    const currentErrors: Errors = {};
    fields.forEach((field) => {
      const inputEl = (event.target as HTMLFormElement).elements.namedItem(field.label) as HTMLInputElement | null;
      const value = inputEl ? inputEl.value : '';

      if (field.required && !value.trim()) {
        currentErrors[field.label] = `${field.label} is required`;
      }
    });
    return currentErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formErrors = validateForm(event);

    if (Object.keys(formErrors).length === 0) {
      onSubmit(event);
    } else {
      setErrors(formErrors);
    }
  };

  return (
    <section className='w-full max-w-md mx-auto flex flex-col gap-3.5'>
      
      {/* Header */}
      <BoxReveal boxColor='#659287' duration={0.35}>
        <h2 className='font-bold text-xl tracking-tight text-[#1F2925]'>
          {header}
        </h2>
      </BoxReveal>

      {subHeader && (
        <BoxReveal boxColor='#659287' duration={0.35} className='pb-1'>
          <p className='text-[#6B7E76] text-xs font-medium'>
            {subHeader}
          </p>
        </BoxReveal>
      )}

      {/* 1-Click Demo Driver Quick Access (EVoyage PS) */}
      {onDemoLogin && (
        <BoxReveal boxColor='#659287' duration={0.35} width='100%'>
          <button
            type='button'
            onClick={onDemoLogin}
            disabled={loading}
            className='w-full py-2.5 px-3 bg-[#E6F2DD] hover:bg-[#B1D3B9]/50 border border-[#B1D3B9] text-[#1F2925] rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-2xs'
          >
            <Zap className='w-4 h-4 text-[#659287] fill-current' />
            <span>1-Click Quick Demo Driver</span>
          </button>
        </BoxReveal>
      )}

      {/* Google Provider Login */}
      {googleLogin && (
        <>
          <BoxReveal boxColor='#659287' duration={0.35} width='100%'>
            <button
              className='group/btn bg-white hover:bg-gray-50 w-full rounded-xl border border-[#B1D3B9] h-10 font-semibold text-xs text-[#2D3A35] flex items-center justify-center gap-2.5 transition-colors shadow-2xs relative overflow-hidden'
              type='button'
              onClick={onGoogleLogin}
            >
              <span className='flex items-center justify-center w-5 h-5 rounded-full bg-blue-50 text-blue-600 font-bold text-xs'>
                G
              </span>
              <span>{googleLogin}</span>
              <BottomGradient />
            </button>
          </BoxReveal>

          <BoxReveal boxColor='#659287' duration={0.35} width='100%'>
            <section className='flex items-center gap-3 my-1'>
              <hr className='flex-1 border-dashed border-[#B1D3B9]' />
              <p className='text-[#8FA59B] text-xs font-semibold uppercase tracking-wider'>
                or continue with credentials
              </p>
              <hr className='flex-1 border-dashed border-[#B1D3B9]' />
            </section>
          </BoxReveal>
        </>
      )}

      <form onSubmit={handleSubmit} className='space-y-3'>
        <section
          className={`grid grid-cols-1 ${fieldPerRow > 1 ? `md:grid-cols-${fieldPerRow}` : ''} gap-3`}
        >
          {fields.map((field) => (
            <section key={field.label} className='flex flex-col gap-1.5'>
              <BoxReveal boxColor='#659287' duration={0.35}>
                <Label htmlFor={field.label}>
                  <span>{field.label}</span>
                  {field.required && <span className='text-emerald-700 font-bold'>*</span>}
                </Label>
              </BoxReveal>

              <BoxReveal
                width='100%'
                boxColor='#659287'
                duration={0.35}
                className='flex flex-col space-y-1 w-full'
              >
                <section className='relative'>
                  <Input
                    type={
                      field.type === 'password'
                        ? visible
                          ? 'text'
                          : 'password'
                        : field.type
                    }
                    id={field.label}
                    name={field.label}
                    value={field.value}
                    placeholder={field.placeholder}
                    onChange={field.onChange}
                  />

                  {field.type === 'password' && (
                    <button
                      type='button'
                      onClick={toggleVisibility}
                      className='absolute inset-y-0 right-0 pr-3 flex items-center text-[#8FA59B] hover:text-[#659287]'
                    >
                      {visible ? (
                        <EyeOff className='h-4 w-4' />
                      ) : (
                        <Eye className='h-4 w-4' />
                      )}
                    </button>
                  )}
                </section>

                {errors[field.label] && (
                  <p className='text-red-600 text-[11px] font-medium'>
                    {errors[field.label]}
                  </p>
                )}
              </BoxReveal>
            </section>
          ))}
        </section>

        {errorField && (
          <BoxReveal width='100%' boxColor='#659287' duration={0.35}>
            <div className='p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl text-center font-medium'>
              {errorField}
            </div>
          </BoxReveal>
        )}

        {/* Submit CTA */}
        <BoxReveal
          width='100%'
          boxColor='#659287'
          duration={0.35}
          overflow='visible'
        >
          <button
            className='bg-[#659287] hover:bg-[#52796F] relative group/btn text-white w-full rounded-xl h-10 font-bold text-xs shadow-sm transition-all flex items-center justify-center space-x-1.5 overflow-hidden'
            type='submit'
            disabled={loading}
          >
            <span>{loading ? 'Authenticating...' : submitButton}</span>
            <span>&rarr;</span>
            <BottomGradient />
          </button>
        </BoxReveal>

        {textVariantButton && goTo && (
          <BoxReveal boxColor='#659287' duration={0.35} width='100%'>
            <section className='pt-1 text-center'>
              <button
                type='button'
                className='text-xs text-[#659287] hover:underline font-semibold'
                onClick={goTo}
              >
                {textVariantButton}
              </button>
            </section>
          </BoxReveal>
        )}
      </form>
    </section>
  );
});

// ==================== AuthTabs Component ====================

interface AuthTabsProps {
  formFields: {
    header: string;
    subHeader?: string;
    fields: Array<{
      label: string;
      required?: boolean;
      type: FieldType;
      placeholder?: string;
      value?: string;
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    }>;
    submitButton: string;
    textVariantButton?: string;
    errorField?: string;
    loading?: boolean;
  };
  goTo?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onGoogleLogin?: () => void;
  onDemoLogin?: () => void;
}

const AuthTabs = memo(function AuthTabs({
  formFields,
  goTo,
  handleSubmit,
  onGoogleLogin,
  onDemoLogin,
}: AuthTabsProps) {
  return (
    <div className='w-full flex justify-center items-center'>
      <AnimatedForm
        {...formFields}
        fieldPerRow={1}
        onSubmit={handleSubmit}
        goTo={goTo}
        googleLogin='Continue with Google'
        onGoogleLogin={onGoogleLogin}
        onDemoLogin={onDemoLogin}
      />
    </div>
  );
});

// ==================== EVoyage Orbit Icons Configuration ====================

export const evoyageOrbitIcons: IconConfig[] = [
  {
    component: () => (
      <div className='w-9 h-9 rounded-full bg-[#1A2621] border border-[#2DD4BF] flex items-center justify-center text-teal-300 shadow-md' title='Tata Nexon EV'>
        <Zap className='w-4 h-4 fill-current text-teal-300' />
      </div>
    ),
    duration: 18,
    delay: 0,
    radius: 90,
    path: true,
    reverse: false,
  },
  {
    component: () => (
      <div className='w-8 h-8 rounded-full bg-[#182A22] border border-[#10B981] flex items-center justify-center text-emerald-300 shadow-sm' title='Station A 120kW Supercharger'>
        <BatteryCharging className='w-4 h-4 text-emerald-400' />
      </div>
    ),
    duration: 18,
    delay: 9,
    radius: 90,
    path: false,
    reverse: false,
  },
  {
    component: () => (
      <div className='w-9 h-9 rounded-full bg-white border border-[#B1D3B9] flex items-center justify-center text-[#659287] shadow-sm' title='Corridor Highway Route (Indore -> Bhopal)'>
        <Navigation className='w-4 h-4 text-[#659287]' />
      </div>
    ),
    duration: 24,
    delay: 0,
    radius: 140,
    path: true,
    reverse: true,
  },
  {
    component: () => (
      <div className='w-8 h-8 rounded-full bg-white border border-[#B1D3B9] flex items-center justify-center text-emerald-600 shadow-sm' title='Atomic Reservation Lock'>
        <ShieldCheck className='w-4 h-4 text-emerald-600' />
      </div>
    ),
    duration: 24,
    delay: 12,
    radius: 140,
    path: false,
    reverse: true,
  },
  {
    component: () => (
      <div className='w-10 h-10 rounded-full bg-[#1E2925] border border-[#659287] flex items-center justify-center text-white shadow-md' title='Smart Coordinator Fleet Engine'>
        <Server className='w-4 h-4 text-[#A7C0B2]' />
      </div>
    ),
    duration: 30,
    delay: 0,
    radius: 190,
    path: true,
    reverse: false,
  },
  {
    component: () => (
      <div className='w-9 h-9 rounded-full bg-emerald-50 border border-emerald-300 flex items-center justify-center text-emerald-700 shadow-sm' title='Explainable AI Reasoning'>
        <Sparkles className='w-4 h-4 text-emerald-600' />
      </div>
    ),
    duration: 30,
    delay: 15,
    radius: 190,
    path: false,
    reverse: false,
  },
];

// ==================== Standalone Demo Component ====================

export function ModernAnimatedSignInDemo() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('EVoyage Auth Submitted:', { email, password });
  };

  const formFields = {
    header: 'Welcome to EVoyage AI',
    subHeader: 'Intelligent multi-EV corridor routing & charging reservation',
    fields: [
      {
        label: 'Username or Email',
        required: true,
        type: 'text' as FieldType,
        placeholder: 'e.g. driver or user@evoyage.ai',
        value: email,
        onChange: (e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value),
      },
      {
        label: 'Password',
        required: true,
        type: 'password' as FieldType,
        placeholder: 'Enter your password',
        value: password,
        onChange: (e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value),
      },
    ],
    submitButton: 'Sign In to Corridor',
    textVariantButton: 'Forgot password?',
  };

  return (
    <section className='flex flex-col lg:flex-row items-center justify-center min-h-[500px] w-full bg-[#E6F2DD] p-6 gap-6 rounded-3xl border border-[#B1D3B9]'>
      {/* Left Orbit Stage */}
      <div className='relative flex flex-col justify-center items-center w-full lg:w-1/2 min-h-[360px]'>
        <Ripple mainCircleSize={120} />
        <TechOrbitDisplay iconsArray={evoyageOrbitIcons} text='EVoyage AI' subText='NH-46 Corridor Router' />
      </div>

      {/* Right Form Stage */}
      <div className='w-full lg:w-1/2 flex flex-col justify-center items-center bg-white p-6 rounded-2xl border border-[#B1D3B9] shadow-md'>
        <AuthTabs
          formFields={formFields}
          goTo={(e) => { e.preventDefault(); alert('Password reset link sent'); }}
          handleSubmit={handleSubmit}
          onDemoLogin={() => alert('Demo driver access')}
        />
      </div>
    </section>
  );
}

// ==================== Exports ====================

export {
  Input,
  BoxReveal,
  Ripple,
  OrbitingCircles,
  TechOrbitDisplay,
  AnimatedForm,
  AuthTabs,
  Label,
  BottomGradient,
};
