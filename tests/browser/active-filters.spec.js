const { test, expect } = require('@playwright/test');

test('sticky active filters can be removed individually and together on mobile', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('http://127.0.0.1:8000/');
  const toggle=page.locator('#filterToggle');
  const bar=page.getByRole('group',{name:'Active filters'});
  await expect(bar).toBeHidden();
  await toggle.click();
  const chips=page.locator('#styleChips button:visible');
  const names=[];
  for(let i=0;i<4;i++){
    names.push(await chips.nth(i).getAttribute('data-style'));
    await chips.nth(i).click();
  }
  await page.locator('#freeOnly').click();
  await toggle.click();
  await expect(page.locator('#filterPanel')).toBeHidden();
  await expect(bar.locator('[data-remove-filter]')).toHaveCount(5);
  await expect(toggle).toContainText('(5)');
  await expect(bar.getByRole('button',{name:'Clear all'})).toBeInViewport();
  const first=bar.getByRole('button',{name:'Remove '+names[0]+' filter',exact:true});
  await first.focus();
  await first.press('Enter');
  await expect(first).toHaveCount(0);
  await expect(bar.locator('[data-remove-filter]')).toHaveCount(4);
  await expect(bar.getByRole('button',{name:'Remove '+names[1]+' filter',exact:true})).toBeFocused();
  await expect(page.locator('#freeOnly')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#styleChips button[aria-pressed="true"]')).toHaveCount(3);
  await bar.getByRole('button',{name:'Clear all'}).click();
  await expect(bar).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(toggle).not.toContainText('(');
  await expect(page.locator('#freeOnly')).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('#styleChips button[aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('#filterPanel')).toBeHidden();
  await expect(page.locator('#fromDate')).not.toBeFocused();
});

test('removing search and clearing other filters preserves the selected month', async ({page}) => {
  await page.goto('http://127.0.0.1:8000/');
  await page.getByRole('button',{name:'Month',exact:true}).click();
  await page.locator('#nextMonth').click();
  const month=await page.locator('#monthPeriod').textContent();
  await page.locator('#searchToggle').click();
  await page.locator('#search').fill('example');
  const bar=page.getByRole('group',{name:'Active filters'});
  await bar.getByRole('button',{name:'Remove Search “example” filter',exact:true}).click();
  await expect(page.locator('#search')).toHaveValue('');
  await expect(bar).toBeHidden();
  await page.locator('#filterToggle').click();
  await page.locator('#freeOnly').click();
  await bar.getByRole('button',{name:'Clear all'}).click();
  await expect(page.locator('#monthPeriod')).toHaveText(month);
  await expect(page.getByRole('button',{name:'Month',exact:true})).toHaveAttribute('aria-pressed','true');
});
