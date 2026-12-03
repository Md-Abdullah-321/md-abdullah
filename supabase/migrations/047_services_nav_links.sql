-- 047: point the header "Services" link at /services and add the three service pages to the footer.
-- Applied only after the /services routes are live.

-- Header "Services" now opens the services index.
update public.nav_links set href = '/services', updated_at = now()
where area = 'header' and label = 'Services' and href = '/#services';

-- Footer "Pages": the three service pages, after the existing links.
insert into public.nav_links (area, label, href, open_in_new_tab, sort_order, published)
select 'footer_pages', v.label, v.href, false, v.ord, true
from (values ('GoHighLevel','/services/gohighlevel',8),('Automation','/services/automation',9),('AI voice agents','/services/ai-voice-agents',10)) as v(label, href, ord)
where not exists (select 1 from public.nav_links n where n.area = 'footer_pages' and n.href = v.href);
