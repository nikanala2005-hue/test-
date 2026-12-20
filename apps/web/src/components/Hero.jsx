import { Zap, ShieldCheck, Truck } from 'lucide-react';
import VehicleSelector from './VehicleSelector';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg" aria-hidden="true" />
      <div className="container">
        <div className="hero-inner">
          <div className="hero-content">
            <span className="hero-kicker">
              <Zap size={12} /> فروشگاه تخصصی قطعات و لوازم یدکی خودرو
            </span>
            <h1 className="hero-title">
              رانندگی بهتر،
              <span className="accent">عملکرد بالاتر</span>
            </h1>
            <p className="hero-desc">قطعات باکیفیت خودرو برای هر نوع خودرو و مدل.</p>

            <VehicleSelector />

            <div className="hero-note">
              <span>
                <ShieldCheck size={13} /> ضمانت اصالت کالا
              </span>
              <span>
                <Truck size={13} /> ارسال به سراسر کشور
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
