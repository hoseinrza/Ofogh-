/**
 * فروشگاه مدرن افق - کامپوننت پیشرفته نمودار فروش با کتابخانه D3.js
 * Visual Monthly Sales Analytics Chart with D3.js (Area & Bar views, Interactive Tooltip, Persian RTL)
 */

window.SalesChartD3 = {
  container: null,
  svg: null,
  tooltip: null,
  currentMetric: 'revenue', // 'revenue' | 'orders'
  currentType: 'area',      // 'area' | 'bar'
  currentPeriod: 'all',     // 'all' | 'h1' | 'h2'
  resizeObserver: null,

  init(containerId = 'admin-sales-chart') {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    // اطمینان از لود بودن کتابخانه D3 با مکانیزم بارگذاری خودکار و Fallback
    if (typeof d3 === 'undefined') {
      console.warn('D3.js is not loaded yet. Attempting auto-load...');
      if (!document.getElementById('d3-core-script')) {
        const script = document.createElement('script');
        script.id = 'd3-core-script';
        script.src = '/assets/js/d3.min.js';
        script.onload = () => this.init(containerId);
        script.onerror = () => {
          const cdn = document.createElement('script');
          cdn.src = 'https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js';
          cdn.onload = () => this.init(containerId);
          document.head.appendChild(cdn);
        };
        document.head.appendChild(script);
        return;
      }
      setTimeout(() => this.init(containerId), 150);
      return;
    }

    this.setupUI();
    this.setupTooltip();
    this.render();

    // واکنش‌گرایی در تغییر اندازه صفحه یا باز/بسته شدن سایدبار
    if (window.ResizeObserver) {
      if (this.resizeObserver) this.resizeObserver.disconnect();
      this.resizeObserver = new ResizeObserver(() => {
        this.render();
      });
      this.resizeObserver.observe(this.container);
    } else {
      window.addEventListener('resize', () => this.render());
    }
  },

  // داده واقعی ۱۲ ماه اخیر از سرور؛ بدون آن، داده نمونه استفاده می‌شود
  liveData() {
    const monthly = window.OFOGH_MONTHLY;
    if (!Array.isArray(monthly) || monthly.length === 0) return null;

    return monthly.map((item, index) => {
      const [year, month] = String(item.period || '').split('-').map(Number);
      const date = new Date(Date.UTC(year, (month || 1) - 1, 15));
      const label = new Intl.DateTimeFormat('fa-IR', { month: 'long' }).format(date);
      const yearLabel = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(date);
      const prev = monthly[index - 1];
      const growth = prev && prev.revenue > 0
        ? Math.round(((item.revenue - prev.revenue) / prev.revenue) * 1000) / 10
        : 0;

      return {
        month: label,
        monthIndex: month,
        year: yearLabel,
        revenue: Number(item.revenue) || 0,
        orders: Number(item.orders) || 0,
        growth
      };
    });
  },

  getData() {
    const live = this.liveData();

    if (live) {
      if (this.currentPeriod === 'h1') return live.slice(0, 6);
      if (this.currentPeriod === 'h2') return live.slice(6);
      return live;
    }

    const raw = (window.MOCK_DATA && window.MOCK_DATA.monthlySales) ? window.MOCK_DATA.monthlySales : [
      { month: 'فروردین', monthIndex: 1, revenue: 32000000, orders: 14, growth: 0 },
      { month: 'اردیبهشت', monthIndex: 2, revenue: 45000000, orders: 19, growth: 40.6 },
      { month: 'خرداد', monthIndex: 3, revenue: 38500000, orders: 16, growth: -14.4 },
      { month: 'تیر', monthIndex: 4, revenue: 52000000, orders: 22, growth: 35.1 },
      { month: 'مرداد', monthIndex: 5, revenue: 48000000, orders: 20, growth: -7.7 },
      { month: 'شهریور', monthIndex: 6, revenue: 64500000, orders: 27, growth: 34.4 },
      { month: 'مهر', monthIndex: 7, revenue: 84200000, orders: 35, growth: 30.5 },
      { month: 'آبان', monthIndex: 8, revenue: 78000000, orders: 32, growth: -7.4 },
      { month: 'آذر', monthIndex: 9, revenue: 91500000, orders: 39, growth: 17.3 },
      { month: 'دی', monthIndex: 10, revenue: 86000000, orders: 36, growth: -6.0 },
      { month: 'بهمن', monthIndex: 11, revenue: 104000000, orders: 44, growth: 20.9 },
      { month: 'اسفند', monthIndex: 12, revenue: 138000000, orders: 58, growth: 32.7 }
    ];

    if (this.currentPeriod === 'h1') {
      return raw.filter(d => d.monthIndex <= 6);
    }
    if (this.currentPeriod === 'h2') {
      return raw.filter(d => d.monthIndex > 6);
    }
    return raw;
  },

  setupUI() {
    const parentBox = this.container.closest('.chart-box');
    if (!parentBox) return;

    // ایجاد نوار کنترل و گزینه‌های تغییر نما (اگر قبلاً اضافه نشده باشد)
    let controls = parentBox.querySelector('.d3-chart-controls');
    if (!controls) {
      const header = parentBox.querySelector('.chart-header');
      if (header) {
        controls = document.createElement('div');
        controls.className = 'd3-chart-controls';
        controls.innerHTML = `
          <div class="d3-control-group">
            <span class="d3-control-label">شاخص:</span>
            <div class="d3-segmented-control" id="d3-metric-switcher">
              <button type="button" class="d3-seg-btn active" data-metric="revenue">درآمد فروش</button>
              <button type="button" class="d3-seg-btn" data-metric="orders">تعداد سفارش‌ها</button>
            </div>
          </div>
          <div class="d3-control-group">
            <span class="d3-control-label">حالت نمایش:</span>
            <div class="d3-segmented-control" id="d3-type-switcher">
              <button type="button" class="d3-seg-btn active" data-type="area">منحنی پیوسته</button>
              <button type="button" class="d3-seg-btn" data-type="bar">میله‌ای</button>
            </div>
          </div>
          <div class="d3-control-group">
            <span class="d3-control-label">بازه زمانی:</span>
            <div class="d3-segmented-control" id="d3-period-switcher">
              <button type="button" class="d3-seg-btn active" data-period="all">کل سال</button>
              <button type="button" class="d3-seg-btn" data-period="h1">۶ ماهه اول</button>
              <button type="button" class="d3-seg-btn" data-period="h2">۶ ماهه دوم</button>
            </div>
          </div>
        `;
        header.appendChild(controls);

        // رویدادهای سوییچر شاخص
        controls.querySelectorAll('[data-metric]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            controls.querySelectorAll('[data-metric]').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            this.currentMetric = e.currentTarget.getAttribute('data-metric');
            this.render();
          });
        });

        // رویدادهای سوییچر نوع نمودار
        controls.querySelectorAll('[data-type]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            controls.querySelectorAll('[data-type]').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            this.currentType = e.currentTarget.getAttribute('data-type');
            this.render();
          });
        });

        // رویدادهای سوییچر دوره زمانی
        controls.querySelectorAll('[data-period]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            controls.querySelectorAll('[data-period]').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            this.currentPeriod = e.currentTarget.getAttribute('data-period');
            this.render();
          });
        });
      }
    }

    // ایجاد نوار خلاصه آمار عملکرد فروش (Summary Metrics Strip)
    let summaryStrip = parentBox.querySelector('.d3-chart-summary-strip');
    if (!summaryStrip) {
      summaryStrip = document.createElement('div');
      summaryStrip.className = 'd3-chart-summary-strip';
      summaryStrip.innerHTML = `
        <div class="d3-summary-card">
          <span class="d3-summary-title">مجموع فروش دوره:</span>
          <span class="d3-summary-val font-tabular" id="d3-sum-revenue">-</span>
        </div>
        <div class="d3-summary-card">
          <span class="d3-summary-title">مجموع کل سفارش‌ها:</span>
          <span class="d3-summary-val font-tabular" id="d3-sum-orders">-</span>
        </div>
        <div class="d3-summary-card">
          <span class="d3-summary-title">اوج فروش ماهانه:</span>
          <span class="d3-summary-val font-tabular" style="color:var(--color-primary);" id="d3-sum-peak">-</span>
        </div>
        <div class="d3-summary-card">
          <span class="d3-summary-title">میانگین ماهانه فروش:</span>
          <span class="d3-summary-val font-tabular" id="d3-sum-avg">-</span>
        </div>
      `;
      this.container.parentNode.insertBefore(summaryStrip, this.container);
    }

    this.updateSummaryStrip();
  },

  updateSummaryStrip() {
    const parentBox = this.container ? this.container.closest('.chart-box') : null;
    if (!parentBox) return;

    const data = this.getData();
    if (!data || data.length === 0) return;

    const totalRev = data.reduce((sum, d) => sum + d.revenue, 0);
    const totalOrd = data.reduce((sum, d) => sum + d.orders, 0);
    const avgRev = Math.round(totalRev / data.length);
    const peakMonth = [...data].sort((a, b) => b.revenue - a.revenue)[0];

    const revEl = parentBox.querySelector('#d3-sum-revenue');
    const ordEl = parentBox.querySelector('#d3-sum-orders');
    const peakEl = parentBox.querySelector('#d3-sum-peak');
    const avgEl = parentBox.querySelector('#d3-sum-avg');

    if (revEl) {
      revEl.textContent = window.formatPrice ? window.formatPrice(totalRev) : (totalRev.toLocaleString('fa-IR') + ' تومان');
    }
    if (ordEl) {
      ordEl.textContent = (window.toPersianDigits ? window.toPersianDigits(totalOrd) : totalOrd) + ' سفارش';
    }
    if (peakEl && peakMonth) {
      const peakAmount = window.formatPrice ? window.formatPrice(peakMonth.revenue) : peakMonth.revenue;
      peakEl.textContent = `${peakMonth.month} (${peakAmount})`;
    }
    if (avgEl) {
      avgEl.textContent = window.formatPrice ? window.formatPrice(avgRev) : (avgRev.toLocaleString('fa-IR') + ' تومان');
    }
  },

  setupTooltip() {
    let tip = document.getElementById('d3-chart-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'd3-chart-tooltip';
      tip.className = 'd3-chart-tooltip';
      document.body.appendChild(tip);
    }
    this.tooltip = d3.select('#d3-chart-tooltip');
  },

  render() {
    if (!this.container || typeof d3 === 'undefined') return;
    const data = this.getData();

    this.updateSummaryStrip();

    // پاکسازی بوم قبلی
    this.container.innerHTML = '';

    const containerWidth = this.container.getBoundingClientRect().width || 700;
    if (containerWidth <= 0) return;

    const height = 270;
    const isMobile = containerWidth < 500;
    const margin = { 
      top: 25, 
      right: isMobile ? 15 : 25, 
      bottom: 45, 
      left: isMobile ? 50 : 65 
    };
    const innerWidth = containerWidth - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    // ایجاد بوم SVG اصلی
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', containerWidth)
      .attr('height', height)
      .attr('viewBox', `0 0 ${containerWidth} ${height}`)
      .attr('class', 'd3-sales-svg')
      .style('overflow', 'visible');

    // تعریف گرادیان‌های رنگی
    const defs = svg.append('defs');
    
    // گرادیان پرکردن نمودار مساحتی
    const areaGrad = defs.append('linearGradient')
      .attr('id', 'd3-sales-area-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    areaGrad.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0f766e')
      .attr('stop-opacity', 0.35);

    areaGrad.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#0f766e')
      .attr('stop-opacity', 0.01);

    // گرادیان ستون‌ها
    const barGrad = defs.append('linearGradient')
      .attr('id', 'd3-sales-bar-gradient')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');

    barGrad.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0f766e')
      .attr('stop-opacity', 0.95);

    barGrad.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#115e59')
      .attr('stop-opacity', 0.75);

    // گروه اصلی با حاشیه
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // مقیاس‌ها (Scales)
    const isRevenue = this.currentMetric === 'revenue';
    const metricKey = isRevenue ? 'revenue' : 'orders';

    const xScale = d3.scaleBand()
      .domain(data.map(d => d.month))
      .range([0, innerWidth])
      .padding(isMobile ? 0.25 : 0.35);

    const maxVal = d3.max(data, d => d[metricKey]) || 100;
    const yScale = d3.scaleLinear()
      .domain([0, maxVal * 1.15])
      .range([innerHeight, 0])
      .nice();

    // رسم خطوط راهنما (Gridlines)
    g.append('g')
      .attr('class', 'd3-gridlines')
      .call(
        d3.axisLeft(yScale)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat('')
      )
      .selectAll('line')
      .attr('stroke', 'var(--color-border-subtle, #f0f0f2)')
      .attr('stroke-dasharray', '3 3');

    // محور افقی (X Axis)
    const xAxis = g.append('g')
      .attr('class', 'd3-axis d3-axis-x')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale).tickSize(0).tickPadding(10));

    xAxis.select('.domain').attr('stroke', 'var(--color-border, #e4e4e7)');
    xAxis.selectAll('text')
      .attr('fill', 'var(--color-text-muted, #71717a)')
      .style('font-size', isMobile ? '10px' : '11.5px')
      .style('font-family', 'var(--font-primary, Vazirmatn, sans-serif)');

    // محور عمودی (Y Axis) با برچسب‌های فارسی
    const yAxis = g.append('g')
      .attr('class', 'd3-axis d3-axis-y')
      .call(
        d3.axisLeft(yScale)
          .ticks(5)
          .tickSize(0)
          .tickPadding(12)
          .tickFormat(d => {
            if (isRevenue) {
              const mil = d / 1000000;
              return (window.toPersianDigits ? window.toPersianDigits(mil.toFixed(mil % 1 === 0 ? 0 : 1)) : mil) + ' م.ت';
            }
            return (window.toPersianDigits ? window.toPersianDigits(d) : d) + ' عدد';
          })
      );

    yAxis.select('.domain').remove();
    yAxis.selectAll('text')
      .attr('fill', 'var(--color-text-muted, #71717a)')
      .style('font-size', '10.5px')
      .style('font-family', 'var(--font-primary, Vazirmatn, sans-serif)');

    // خط راهنمای عمودی هنگام هاور
    const hoverLine = g.append('line')
      .attr('class', 'd3-hover-line')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', 'var(--color-primary, #0f766e)')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4 4')
      .style('opacity', 0);

    // حالت ۱: نمودار مساحتی و خطی پیوسته (Area & Line Chart)
    if (this.currentType === 'area') {
      const areaGen = d3.area()
        .x(d => xScale(d.month) + xScale.bandwidth() / 2)
        .y0(innerHeight)
        .y1(d => yScale(d[metricKey]))
        .curve(d3.curveMonotoneX);

      const lineGen = d3.line()
        .x(d => xScale(d.month) + xScale.bandwidth() / 2)
        .y(d => yScale(d[metricKey]))
        .curve(d3.curveMonotoneX);

      // رسم ناحیه گرادیانی زیر منحنی
      g.append('path')
        .datum(data)
        .attr('class', 'd3-area-path')
        .attr('fill', 'url(#d3-sales-area-gradient)')
        .attr('d', areaGen);

      // رسم خط منحنی اصلی
      const linePath = g.append('path')
        .datum(data)
        .attr('class', 'd3-line-path')
        .attr('fill', 'none')
        .attr('stroke', '#0f766e')
        .attr('stroke-width', 3)
        .attr('stroke-linecap', 'round')
        .attr('stroke-linejoin', 'round')
        .attr('d', lineGen);

      // انیمیشن رسم روان خط
      const pathLength = linePath.node().getTotalLength();
      linePath
        .attr('stroke-dasharray', `${pathLength} ${pathLength}`)
        .attr('stroke-dashoffset', pathLength)
        .transition()
        .duration(800)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // گروه نقاط داده (Dots)
      const dotsGroup = g.append('g').attr('class', 'd3-dots-group');

      const dots = dotsGroup.selectAll('.d3-dot')
        .data(data)
        .enter()
        .append('circle')
        .attr('class', 'd3-dot')
        .attr('cx', d => xScale(d.month) + xScale.bandwidth() / 2)
        .attr('cy', innerHeight)
        .attr('r', 5)
        .attr('fill', '#ffffff')
        .attr('stroke', '#0f766e')
        .attr('stroke-width', 2.5)
        .style('cursor', 'pointer');

      dots.transition()
        .duration(750)
        .delay((d, i) => i * 45)
        .attr('cy', d => yScale(d[metricKey]));

      // رویدادهای هاور نقاط داده
      dots
        .on('mouseenter', (event, d) => {
          d3.select(event.currentTarget)
            .transition().duration(150)
            .attr('r', 7.5)
            .attr('stroke-width', 3.5)
            .attr('fill', '#f0fdfa');

          hoverLine
            .attr('x1', xScale(d.month) + xScale.bandwidth() / 2)
            .attr('x2', xScale(d.month) + xScale.bandwidth() / 2)
            .style('opacity', 1);

          this.showTooltip(event, d, isRevenue);
        })
        .on('mouseleave', (event) => {
          d3.select(event.currentTarget)
            .transition().duration(150)
            .attr('r', 5)
            .attr('stroke-width', 2.5)
            .attr('fill', '#ffffff');

          hoverLine.style('opacity', 0);
          this.hideTooltip();
        });

    } else {
      // حالت ۲: نمودار میله‌ای ستونی (Bar Chart)
      const bars = g.selectAll('.d3-bar')
        .data(data)
        .enter()
        .append('rect')
        .attr('class', 'd3-bar')
        .attr('x', d => xScale(d.month))
        .attr('width', xScale.bandwidth())
        .attr('y', innerHeight)
        .attr('height', 0)
        .attr('rx', 4)
        .attr('fill', 'url(#d3-sales-bar-gradient)')
        .style('cursor', 'pointer');

      bars.transition()
        .duration(650)
        .delay((d, i) => i * 40)
        .ease(d3.easeCubicOut)
        .attr('y', d => yScale(d[metricKey]))
        .attr('height', d => Math.max(0, innerHeight - yScale(d[metricKey])));

      // برچسب مقادیر بالای هر میله
      const labels = g.selectAll('.d3-bar-val')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'd3-bar-val')
        .attr('x', d => xScale(d.month) + xScale.bandwidth() / 2)
        .attr('y', d => yScale(d[metricKey]) - 6)
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--color-text-main, #18181b)')
        .style('font-size', '10px')
        .style('font-weight', '600')
        .style('opacity', 0)
        .text(d => {
          if (isRevenue) {
            const m = d.revenue / 1000000;
            return (window.toPersianDigits ? window.toPersianDigits(m.toFixed(0)) : m) + ' م';
          }
          return (window.toPersianDigits ? window.toPersianDigits(d.orders) : d.orders);
        });

      labels.transition()
        .delay(650)
        .duration(250)
        .style('opacity', 1);

      // رویدادهای هاور میله‌ها
      bars
        .on('mouseenter', (event, d) => {
          d3.select(event.currentTarget)
            .transition().duration(120)
            .attr('fill', '#0f766e');

          this.showTooltip(event, d, isRevenue);
        })
        .on('mouseleave', (event) => {
          d3.select(event.currentTarget)
            .transition().duration(120)
            .attr('fill', 'url(#d3-sales-bar-gradient)');

          this.hideTooltip();
        });
    }
  },

  showTooltip(event, d, isRevenue) {
    if (!this.tooltip) return;

    const growthHtml = d.growth !== 0 
      ? `<span class="d3-tip-growth ${d.growth > 0 ? 'pos' : 'neg'}">
          ${d.growth > 0 ? '▲ +' : '▼ '}${window.toPersianDigits ? window.toPersianDigits(Math.abs(d.growth).toFixed(1)) : Math.abs(d.growth)}٪ رشد
        </span>`
      : '<span class="d3-tip-growth neut">مبدأ سال</span>';

    const formattedRevenue = window.formatPrice 
      ? window.formatPrice(d.revenue) 
      : (d.revenue.toLocaleString('fa-IR') + ' تومان');

    const formattedOrders = window.toPersianDigits ? window.toPersianDigits(d.orders) : d.orders;

    this.tooltip.html(`
      <div class="d3-tip-header">
        <strong>${d.month} ${d.year || ''}</strong>
        ${growthHtml}
      </div>
      <div class="d3-tip-body">
        <div class="d3-tip-row">
          <span class="d3-tip-key">میزان فروش:</span>
          <strong class="d3-tip-val font-tabular" style="color:var(--color-primary);">${formattedRevenue}</strong>
        </div>
        <div class="d3-tip-row">
          <span class="d3-tip-key">تعداد سفارش‌ها:</span>
          <span class="d3-tip-val font-tabular">${formattedOrders} سفارش</span>
        </div>
      </div>
    `);

    // محاسبه مختصات هوشمند هاور شناور
    const tipNode = this.tooltip.node();
    const tipWidth = tipNode.offsetWidth || 180;
    const tipHeight = tipNode.offsetHeight || 90;

    let left = event.pageX - (tipWidth / 2);
    let top = event.pageY - tipHeight - 16;

    if (left < 10) left = 10;
    if (left + tipWidth > window.innerWidth - 10) left = window.innerWidth - tipWidth - 10;

    this.tooltip
      .style('left', `${left}px`)
      .style('top', `${top}px`)
      .classed('is-visible', true);
  },

  hideTooltip() {
    if (this.tooltip) {
      this.tooltip.classed('is-visible', false);
    }
  }
};
