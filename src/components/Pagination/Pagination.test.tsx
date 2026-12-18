import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('displays the current page and total pages', () => {
    render(<Pagination currentPage={2} totalPages={5} onPageChange={vi.fn()} />);

    const pagination = screen.getByRole('navigation', {
      name: 'Pagination',
    });

    expect(pagination).toHaveTextContent('Page 2 of 5');
  });

  it('previos btn disabled on 1-st page', () => {
    render(<Pagination currentPage={1} totalPages={5} onPageChange={vi.fn()} />);

    const prevBtn = screen.getByRole('button', {
      name: 'Previous',
    });

    expect(prevBtn).toBeDisabled();
  });

  it('next btn disabled on last page', () => {
    render(<Pagination currentPage={5} totalPages={5} onPageChange={vi.fn()} />);

    const nextBtn = screen.getByRole('button', {
      name: 'Next',
    });

    expect(nextBtn).toBeDisabled();
  });

  it('calls onPageChange with the next page number', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();

    render(<Pagination currentPage={2} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(onPageChange).toHaveBeenCalledTimes(1);
  });

  it('calls onPageChange with the previous page number', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();

    render(<Pagination currentPage={3} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByRole('button', { name: 'Previous' }));

    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(onPageChange).toHaveBeenCalledTimes(1);
  });

  it('both buttons disabled when 1 page available', async () => {
    render(<Pagination currentPage={1} totalPages={1} onPageChange={vi.fn()} />);

    const nextBtn = screen.getByRole('button', {
      name: 'Next',
    });

    const prevBtn = screen.getByRole('button', {
      name: 'Previous',
    });

    expect(nextBtn).toBeDisabled();
    expect(prevBtn).toBeDisabled();
  });
});
