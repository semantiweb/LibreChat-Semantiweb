import React, { useMemo } from 'react';
import { Label } from '@librechat/client';
import type t from 'librechat-data-provider';
import { useLocalize, TranslationKeys, useAgentCategories } from '~/hooks';
import { cn, renderAgentAvatar, getContactDisplayName } from '~/utils';

interface AgentCardProps {
  agent: t.Agent; // The agent data to display
  onClick: () => void; // Callback when card is clicked
  className?: string; // Additional CSS classes
  showCategoryTag?: boolean; // Whether to show the category tag (default: true)
}

/**
 * Card component to display agent information
 */
const AgentCard: React.FC<AgentCardProps> = ({ agent, onClick, className = '', showCategoryTag = true }) => {
  const localize = useLocalize();
  const { categories } = useAgentCategories();

  const categoryLabel = useMemo(() => {
    if (!agent.category) return '';

    const category = categories.find((cat) => cat.value === agent.category);
    if (category) {
      if (category.label && category.label.startsWith('com_')) {
        return localize(category.label as TranslationKeys);
      }
      return category.label;
    }

    return agent.category.charAt(0).toUpperCase() + agent.category.slice(1);
  }, [agent.category, categories, localize]);

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl',
        'cursor-pointer transition-all duration-200',
        'p-6',
        className,
      )}
      style={{
        backgroundColor: 'var(--accent-primary-lighter)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--accent-primary-light)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--accent-primary-lighter)';
      }}
      onClick={onClick}
      aria-label={localize('com_agents_agent_card_label', {
        name: agent.name,
        description: agent.description ?? '',
      })}
      aria-describedby={`agent-${agent.id}-description`}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Horizontal layout: Avatar + Content */}
      <div className="flex items-start gap-5">
        {/* Avatar - Large and round */}
        <div className="flex-shrink-0">{renderAgentAvatar(agent, { size: 'lg' })}</div>

        {/* Content column */}
        <div className="flex min-w-0 flex-1 flex-col space-y-2">
          {/* Agent name - Bold and uppercase */}
          <Label className="line-clamp-2 break-words text-base font-bold uppercase tracking-wide text-gray-900">
            {agent.name}
          </Label>

          {/* Category tag - Green pill */}
          {showCategoryTag && agent.category && (
            <div
              className="inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-medium"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-text)' }}
            >
              <Label className="font-medium">{categoryLabel}</Label>
            </div>
          )}

          {/* Agent description */}
          <p
            id={`agent-${agent.id}-description`}
            className="text-sm leading-relaxed text-gray-700"
            {...(agent.description ? { 'aria-label': `Description: ${agent.description}` } : {})}
          >
            {agent.description ?? ''}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AgentCard;
