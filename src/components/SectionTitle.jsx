function SectionTitle({ kicker, title, subtitle, align = 'left' }) {
  return (
    <div className={align === 'center' ? 'text-center mb-4' : 'mb-4'}>
      {kicker ? <span className="section-kicker">{kicker}</span> : null}
      {title ? <h2 className="section-heading">{title}</h2> : null}
      {subtitle ? <p className={`section-sub ${align === 'center' ? 'mx-auto' : ''}`}>{subtitle}</p> : null}
    </div>
  )
}

export default SectionTitle
