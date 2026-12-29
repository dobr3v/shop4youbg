import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation, queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Heart, Gift, Truck, ShieldCheck, Star, Minus, Plus, Sparkles, Package, Flower2, Gem, ShoppingBag, LockKeyhole } from 'lucide-react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import detail from '@/assets/silver-set.webp.asset.json';
import set from '@/assets/gift-set.webp.asset.json';
import box from '@/assets/gift-box.webp.asset.json';
import studioRoses from '@/assets/roses-studio.png.asset.json';
import studioNecklace from '@/assets/silver-necklace.webp.asset.json';
import studioBag from '@/assets/gift-bag.webp.asset.json';
import { calculateTotal, formatPrice, orderSchema, type Order } from '@/lib/order';
import { submitOrder } from '@/lib/order.functions';
import { getEcontOffices } from '@/lib/econt.functions';
import { officeLabel } from '@/lib/econt';
import { EcontOfficePicker } from '@/components/econt-office-picker';
const officesQuery = queryOptions({ queryKey: ['econt-offices'], queryFn: () => getEcontOffices(), staleTime: 60 * 60 * 1000 });

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(officesQuery),
  errorComponent: () => <div className="page-width section"><h2>Страницата не можа да се зареди.</h2><a href="/">Опитай отново</a></div>,
  notFoundComponent: () => <div className="page-width section">Страницата не е намерена.</div>,
  head: () => ({ meta: [
    { title: 'Shop4You | Подаръкът, който казва повече от думи' },
    { name: 'description', content: '11 вечни рози, елегантно колие и подаръчна торбичка за 20 €. Подарете емоция с Shop4You. Наложен платеж с Еконт.' },
    { property: 'og:title', content: 'Shop4You — един подарък, безброй емоции' },
    { property: 'og:description', content: '11 вечни рози + колие + подаръчна торбичка. Само 20 €.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Shop,
});
const photos = [{ asset: detail, alt: '11 червени рози и колие със сърце в отворена подаръчна кутия' }, { asset: set, alt: 'Пълният комплект с подаръчна торбичка' }, { asset: box, alt: 'Луксозната кутия Love Forever' }];
const reviews = [
  ['Мария И.', 'София', 'Получих го за годишнината ни. Розите са прекрасни, а колието е толкова нежно. Един наистина мил жест!'],
  ['Георги П.', 'Пловдив', 'Изненадах приятелката си за рождения ѝ ден. Усмивката ѝ каза всичко. Много красив комплект.'],
  ['Елена Д.', 'Варна', 'Харесва ми, че всичко е събрано в една кутия. Подаръкът изглежда елегантно и е готов за подаряване.'],
  ['Николай К.', 'Бургас', 'Малък подарък с голямо послание. Чудесна идея, когато искаш да кажеш „обичам те“ по различен начин.'],
];
const faqs = [
  ['Колко издържат вечните рози?', 'Розите са декоративни и не изискват поливане. Пазете ги от влага и пряка слънчева светлина. Точният материал и срок на запазване ще бъдат уточнени от магазина.'],
  ['Какъв е срокът за доставка?', 'Доставяме с Еконт. Конкретният срок и цената на доставката се уточняват при потвърждение на поръчката. Доставката не е включена в цената на комплекта.'],
  ['Мога ли да прегледам пратката преди плащане?', 'Да, пратката е с опция преглед преди плащане. Плащате с наложен платеж при получаване.'],
  ['Мога ли да добавя картичка с лично послание?', 'Да! Изберете луксозната картичка за 3 € във формата и напишете своето послание в полето, което ще се появи.'],
];
function Shop() {
  const { data: officeData, refetch: retryOffices, isFetching: retryingOffices } = useSuspenseQuery(officesQuery);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [card, setCard] = useState(false);
  const [wrapping, setWrapping] = useState(false);
  const [fields, setFields] = useState({ name: '', email: '', phone: '', officeCode: '', address: '', note: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Order | null>(null);
  const [step, setStep] = useState<'closed' | 'upsell' | 'confirmation'>('closed');
  const send = useServerFn(submitOrder);
  const mutation = useMutation({ mutationFn: send });
  const total = calculateTotal({ quantity, card, wrapping, upsell: false });
  const selectedPhoto = photos[photo] ?? photos[0]!;
  const scrollToOrder = () => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
  const update = (key: keyof typeof fields, value: string) => { setFields(prev => ({ ...prev, [key]: value })); setErrors(prev => ({ ...prev, [key]: '' })); };
  function beginOrder(event: React.FormEvent) {
    event.preventDefault();
    const candidate = { ...fields, quantity, card, wrapping, upsell: false, orderId: 'S4Y-' + crypto.randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase() };
    const result = orderSchema.safeParse(candidate);
    if (!result.success) { const next: Record<string, string> = {}; for (const issue of result.error.issues) next[String(issue.path[0])] = issue.message; setErrors(next); return; }
    if (!officeData.offices.some(o => o.code === result.data.officeCode)) { setErrors({ officeCode: 'Изберете офис на Еконт от списъка.' }); return; }
    setDraft(result.data); mutation.reset(); setStep('upsell');
  }
  async function finish(upsell: boolean) {
    if (!draft || mutation.isPending) return;
    const finalOrder = { ...draft, upsell };
    try { const sent = await mutation.mutateAsync({ data: finalOrder }); setDraft({ ...finalOrder, address: sent.address }); setStep('confirmation'); } catch { /* The error is shown in the offer, with a retry. */ }
  }
  return <div className="storefront">
    <div className="delivery-bar"><Truck size={14}/><span>Бърза доставка с Еконт <b>•</b> Преглед преди плащане</span></div>
    <header className="site-header page-width"><a className="wordmark" href="#">Shop<span>4</span>You<span className="wordmark-dot">.</span></a><nav aria-label="Главно меню"><a href="#inside">Комплектът</a><a href="#reviews">Отзиви</a><a href="#faq">Въпроси</a></nav><button className="header-order" onClick={scrollToOrder}>Подари емоция <ArrowRight size={16}/></button></header>
    <main>
      <section className="hero page-width">
        <div className="hero-copy"><div className="eyebrow"><span/> МАЛЪК ЖЕСТ. ГОЛЯМА ЛЮБОВ.</div><h1>Подаръкът, който<br/>казва <em>повече</em><br/>от думи<span>.</span></h1><p className="hero-description">Някои чувства заслужават повече от „обичам те“.<br className="desktop-break"/> Подари 11 вечни рози, нежно колие и спомен,<br className="desktop-break"/> който остава.</p><div className="hero-price"><strong>19,99 <span>€</span></strong><div>Един комплект.<br/><b>Безброй емоции.</b></div></div><button className="primary-button hero-button" onClick={scrollToOrder}>Поръчай комплекта <ArrowRight size={19}/></button><p className="micro-copy"><ShieldCheck size={14}/> Плащаш при получаване. Подаряваш с увереност.</p><div className="hero-benefits"><span><Flower2/>11 вечни рози</span><span><Gem/>Нежно колие</span><span><ShoppingBag/>Подаръчна торбичка</span></div></div>
        <div className="hero-gallery"><div className="hero-photo"><img src={selectedPhoto.asset.url} alt={selectedPhoto.alt} width={768} height={808} fetchPriority="high"/><div className="photo-tag"><Sparkles size={15}/> СЪЗДАДЕН ДА ВПЕЧАТЛЯВА</div><div className="price-seal"><span>ЦЕЛИЯТ КОМПЛЕКТ</span><strong>20 €</strong><Heart size={15}/></div></div><div className="gallery-bottom"><div className="thumbnails">{photos.map((p, i) => <button key={p.alt} className={i === photo ? 'thumbnail selected' : 'thumbnail'} aria-label={`Снимка ${i+1}: ${p.alt}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}><img src={p.asset.url} alt="" width={768} height={768} loading="lazy"/></button>)}</div><span>Красив отвън.<br/><em>Незабравим отвътре.</em></span></div></div>
      </section>
      <section className="occasions"><div className="page-width"><p>ЗА ВСЕКИ ПОВОД, В КОЙТО СЪРЦЕТО ГОВОРИ</p><div className="occasion-list">{['Годишнина', 'Рожден ден', 'Извинение', 'Свети Валентин', '8-ми март'].map((v) => <span key={v}><Heart size={15}/>{v}</span>)}</div></div></section>
      <section id="inside" className="section page-width"><div className="section-heading"><span className="eyebrow">ТРИ ДЕТАЙЛА. ЕДНО ГОЛЯМО „ОБИЧАМ ТЕ“.</span><h2>Всичко за нейната <em>усмивка.</em></h2><p>Подбрани с внимание. Събрани в един незабравим подарък.</p></div><div className="included-grid">{[{icon:Flower2,title:'11 вечни рози',text:'Красота, която не се нуждае от повод. Единадесет червени рози — единадесет причини да се усмихне.',asset:studioRoses}, {icon:Gem,title:'Сребърно колие',text:'Нежно сребърно сърце, което да носи близо до своето. Малък детайл с голямо значение.',asset:studioNecklace}, {icon:ShoppingBag,title:'Подаръчна торбичка',text:'Защото първото впечатление е част от магията. Готово за подаряване, от първия миг.',asset:studioBag}].map((item,i) => <article className="included-card" key={item.title}><div className="included-photo"><img src={item.asset.url} alt={item.title} width={1536} height={1024} loading="lazy"/><span>0{i+1}</span></div><div className="included-text"><item.icon size={21}/><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div></section>
      <section id="reviews" className="reviews-section"><div className="page-width section"><div className="section-heading"><span className="eyebrow">ПОДАРЪЦИТЕ СЕ ПОМНЯТ. ЕМОЦИИТЕ ОСТАВАТ.</span><h2>Думи, които ни <em>стоплят.</em></h2><p>Примерни отзиви — очакваме вашите истински истории.</p></div><div className="review-grid">{reviews.map(([name,city,text]) => <article className="review" key={name}><div className="stars" aria-label="5 от 5 звезди">{Array.from({length:5},(_,i)=><Star key={i} size={14} fill="currentColor"/>)}</div><p>„{text}“</p><div className="review-person"><span className="avatar">{name?.slice(0,1)}</span><div><b>{name}</b><small>{city}</small></div><Heart size={17}/></div></article>)}</div></div></section>
      <section id="faq" className="section faq-section page-width"><div><span className="eyebrow">ДОБРЕ Е ДА ЗНАЕШ</span><h2>Малки въпроси.<br/><em>Ясни отговори.</em></h2><p>За да подариш спокойно и с увереност.</p><Flower2 className="faq-flower" size={76} strokeWidth={0.6}/></div><Accordion type="single" collapsible className="faq-accordion">{faqs.map(([q,a],i) => <AccordionItem value={String(i)} key={q}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}</Accordion></section>
      <section id="order" className="order-section"><div className="page-width order-layout"><div className="order-intro"><span className="eyebrow">НАЙ-КРАСИВИТЕ ЖЕСТОВЕ СА ПРОСТИ</span><h2>Подари ѝ причина<br/>да се <em>усмихне.</em></h2><p>Попълни данните си. Ние се грижим за останалото.</p><div className="order-image"><img src={box.url} alt="Подаръчна кутия с червени рози Love Forever" width={1024} height={768} loading="lazy"/></div><div className="order-trust"><span><Truck/>Еконт</span><span><ShieldCheck/>Преглед</span><span><Gift/>Готов за подаряване</span></div></div><form className="order-form" onSubmit={beginOrder} noValidate><div className="form-heading"><ShoppingBag size={22}/><h3>Твоят подарък</h3><span>01 / 02</span></div><div className="product-row"><img src={detail.url} alt="Подаръчен комплект" width={80} height={80} loading="lazy"/><div><b>Комплект „Вечна любов“</b><small>11 рози + колие + торбичка</small><strong>20 €</strong></div><div className="quantity"><button type="button" aria-label="Намали количеството" onClick={()=>setQuantity(q=>Math.max(1,q-1))} disabled={quantity===1}><Minus size={13}/></button><output aria-label="Количество">{quantity}</output><button type="button" aria-label="Увеличи количеството" onClick={()=>setQuantity(q=>Math.min(20,q+1))} disabled={quantity===20}><Plus size={13}/></button></div></div><div className="extras"><label className={card?'extra active':'extra'}><input type="checkbox" checked={card} onChange={e=>setCard(e.target.checked)}/><span><b>Добави луксозна картичка</b><small>С твоето лично послание</small></span><strong>+3 €</strong></label>{card && <label className="field message-field">Твоето послание<textarea value={fields.message} maxLength={300} onChange={e=>update('message',e.target.value)} placeholder="Напиши нещо от сърце…" rows={3}/></label>}<label className={wrapping?'extra active':'extra'}><input type="checkbox" checked={wrapping} onChange={e=>setWrapping(e.target.checked)}/><span><b>Експресно подаръчно опаковане</b><small>Още един красив детайл</small></span><strong>+2 €</strong></label></div><h4>Данни за доставка</h4><div className="fields-grid">{([{key:'name', label:'Име и фамилия', placeholder:'Мария Иванова',auto:'name'},{key:'phone',label:'Телефон',placeholder:'08…',auto:'tel'},{key:'email',label:'Имейл',placeholder:'name@example.com',auto:'email'}] as const).map(f=><label className={`field ${f.key==='email'?'wide':''}`} key={f.key}>{f.label} <span>*</span><input type={f.key==='phone'?'tel':f.key==='email'?'email':'text'} value={fields[f.key]} aria-label={f.label} autoComplete={f.auto} required maxLength={f.key==='email'?255:f.key==='phone'?20:100} onChange={e=>update(f.key,e.target.value)} placeholder={f.placeholder} aria-invalid={Boolean(errors[f.key])} aria-describedby={errors[f.key]?`error-${f.key}`:undefined}/>{errors[f.key]&&<small role="alert" id={`error-${f.key}`} className="field-error">{errors[f.key]}</small>}</label>)}<EcontOfficePicker offices={officeData.offices} selectedCode={fields.officeCode} onSelect={office=>{setFields(prev=>({...prev,officeCode:office?.code ?? '',address:office ? officeLabel(office) : ''}));setErrors(prev=>({...prev,officeCode:'',address:''}));}} error={errors['officeCode'] || errors['address'] || ''} loadError={officeData.error} onRetry={()=>void retryOffices()} retrying={retryingOffices}/><label className="field wide">Бележка <small>(по желание)</small><textarea value={fields.note} onChange={e=>update('note',e.target.value)} maxLength={500} rows={2} placeholder="Нещо, което искаш да знаем…"/></label></div><div className="total-row"><span>Общо за подаръка</span><strong data-testid="order-total">{formatPrice(total)}</strong></div><p className="delivery-note">Доставката се заплаща отделно по тарифата на куриера.</p><button type="submit" className="primary-button" disabled={!ready}>Завърши поръчката <ArrowRight size={18}/></button><p className="form-security"><LockKeyhole size={13}/> Наложен платеж • Без предварително плащане</p><p className="demo-note">Данните се изпращат чрез Formspree до магазина след финалния избор.</p></form></div></section>
    </main>
    <footer className="page-width"><a className="wordmark" href="#">Shop<span>4</span>You<span className="wordmark-dot">.</span></a><span>Малки подаръци. Големи чувства.</span><small>© {new Date().getFullYear()} Shop4You</small></footer>
    <div className="mobile-order"><div><small>Подари вечна емоция</small><strong>20 €</strong></div><button className="primary-button" onClick={scrollToOrder}>Поръчай за 20 € <ArrowRight size={16}/></button></div>
    <Dialog open={step!=='closed'} onOpenChange={open=>{if(!open && !mutation.isPending) {if(step==='upsell') void finish(false); else setStep('closed');}}}><DialogContent className="offer-dialog" onInteractOutside={e=>e.preventDefault()} onEscapeKeyDown={e=>{if(mutation.isPending)e.preventDefault();}}>{step==='upsell'?<><div className="modal-icon"><Gift size={28}/></div><span className="eyebrow">ЕДИН ПОДАРЪК НИКОГА НЕ Е ДОСТАТЪЧЕН</span><DialogTitle>Изчакай! Още една <em>усмивка?</em></DialogTitle><DialogDescription>Благодарим ти! Преди финалната стъпка, имаме еднократна оферта само за теб.</DialogDescription><img className="upsell-image" src={set.url} alt="Втори подаръчен комплект" width={768} height={768}/><div className="upsell-price"><del>20 €</del><strong>15,99 €</strong><span>Специална цена</span></div><p>Вземи втори комплект само за 15,99 €.<br/><b>Без допълнителна доставка.</b></p>{mutation.isError&&<p role="alert" className="field-error">Не успяхме да потвърдим изпращането. Опитай отново или провери настройките на формата.</p>}<button className="primary-button" disabled={mutation.isPending} onClick={()=>void finish(true)}>{mutation.isPending?'Обработване…':'Добави втория комплект (+15,99 €)'}<Plus size={17}/></button><button className="decline-button" disabled={mutation.isPending} onClick={()=>void finish(false)}>Не, благодаря</button></>:<><div className="modal-icon"><Check size={28}/></div><DialogTitle>Поръчката е изпратена!</DialogTitle><DialogDescription>Благодарим ти за доверието. Ето обобщението на поръчката.</DialogDescription>{draft&&<div className="confirmation"><p className="order-number">Поръчка № {draft.orderId}</p><div><span>Подаръчен комплект × {draft.quantity}</span><b>{draft.quantity*20} €</b></div>{draft.card&&<div><span>Картичка с послание</span><b>3 €</b></div>}{draft.card&&draft.message&&<p className="personal-message">„{draft.message}“</p>}{draft.wrapping&&<div><span>Подаръчно опаковане</span><b>2 €</b></div>}{draft.upsell&&<div><span>Втори комплект с отстъпка</span><b>15,99 €</b></div>}<hr/><p><b>{draft.name}</b><br/>{draft.phone}<br/>{draft.email}<br/>{draft.address}</p>{draft.note&&<p>Бележка: {draft.note}</p>}<div className="final-total"><span>Обща цена</span><strong>{formatPrice(calculateTotal(draft))}</strong></div><small>Наложен платеж. Доставката се заплаща отделно.</small></div>}<button className="primary-button" onClick={()=>setStep('closed')}>Продължи към страницата <Heart size={17}/></button></>}</DialogContent></Dialog>
  </div>;
}
