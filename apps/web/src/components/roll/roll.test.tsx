import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Roll, RollStop } from './roll';

describe('Roll', () => {
  it('keeps the still on show where there is no 3D', () => {
    const { container } = render(
      <Roll kind="coin">
        <RollStop still="coin" />
        <RollStop />
      </Roll>,
    );
    expect(container.querySelector('[data-roll]')).toHaveAttribute('data-roll', 'still');
    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(container.querySelector('canvas')).toBeNull();
  });
});
