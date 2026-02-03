import React, { useRef, useMemo } from 'react';
import { Link } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { OGDialog, OGDialogContent, Button, useToastContext } from '@librechat/client';
import {
  QueryKeys,
  Constants,
  EModelEndpoint,
  PermissionBits,
  LocalStorageKeys,
  AgentListResponse,
  getConfigDefaults,
} from 'librechat-data-provider';
import type t from 'librechat-data-provider';
import { useLocalize, useDefaultConvo, TranslationKeys, useAgentCategories } from '~/hooks';
import { useGetStartupConfig } from '~/data-provider';
import { useChatContext } from '~/Providers';
import { renderAgentAvatar } from '~/utils';

interface SupportContact {
  name?: string;
  email?: string;
}

interface AgentWithSupport extends t.Agent {
  support_contact?: SupportContact;
}
interface AgentDetailProps {
  agent: AgentWithSupport; // The agent data to display
  isOpen: boolean; // Whether the detail dialog is open
  onClose: () => void; // Callback when dialog is closed
}

/**
 * Dialog for displaying agent details
 */
const AgentDetail: React.FC<AgentDetailProps> = ({ agent, isOpen, onClose }) => {
  const localize = useLocalize();
  const queryClient = useQueryClient();
  const { showToast } = useToastContext();
  const dialogRef = useRef<HTMLDivElement>(null);
  const getDefaultConversation = useDefaultConvo();
  const { conversation, newConversation } = useChatContext();
  const { categories } = useAgentCategories();
  const { data: startupConfig } = useGetStartupConfig();
  const defaultInterface = getConfigDefaults().interface;
  const showCategoryTag = useMemo(
    () => (startupConfig?.interface?.marketplace ?? defaultInterface.marketplace)?.categoryTabs !== false,
    [startupConfig, defaultInterface],
  );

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

  /**
   * Navigate to chat with the selected agent
   */
  const handleStartChat = () => {
    if (agent) {
      const keys = [QueryKeys.agents, { requiredPermission: PermissionBits.EDIT }];
      const listResp = queryClient.getQueryData<AgentListResponse>(keys);
      if (listResp != null) {
        if (!listResp.data.some((a) => a.id === agent.id)) {
          const currentAgents = [agent, ...JSON.parse(JSON.stringify(listResp.data))];
          queryClient.setQueryData<AgentListResponse>(keys, { ...listResp, data: currentAgents });
        }
      }

      localStorage.setItem(`${LocalStorageKeys.AGENT_ID_PREFIX}0`, agent.id);

      queryClient.setQueryData<t.TMessage[]>(
        [QueryKeys.messages, conversation?.conversationId ?? Constants.NEW_CONVO],
        [],
      );
      queryClient.invalidateQueries([QueryKeys.messages]);

      /** Template with agent configuration */
      const template = {
        conversationId: Constants.NEW_CONVO as string,
        endpoint: EModelEndpoint.agents,
        agent_id: agent.id,
        title: localize('com_agents_chat_with', { name: agent.name || localize('com_ui_agent') }),
      };

      const currentConvo = getDefaultConversation({
        conversation: { ...(conversation ?? {}), ...template },
        preset: template,
      });

      // Debug: vérifier que agent_id est présent
      console.log('[AgentDetail] currentConvo:', currentConvo);
      console.log('[AgentDetail] agent_id:', currentConvo.agent_id);

      newConversation({
        template: currentConvo,
        preset: template,
      });
    }
  };

  /**
   * Copy the agent's shareable link to clipboard
   */
  const handleCopyLink = () => {
    const baseUrl = new URL(window.location.origin);
    const chatUrl = `${baseUrl.origin}/c/new?agent_id=${agent.id}`;
    navigator.clipboard
      .writeText(chatUrl)
      .then(() => {
        showToast({
          message: localize('com_agents_link_copied'),
        });
      })
      .catch(() => {
        showToast({
          message: localize('com_agents_link_copy_failed'),
        });
      });
  };

  /**
   * Format contact information with mailto links when appropriate
   */
  const formatContact = () => {
    if (!agent?.support_contact) return null;

    const { name, email } = agent.support_contact;

    if (name && email) {
      return (
        <a href={`mailto:${email}`} className="text-primary hover:underline">
          {name}
        </a>
      );
    }

    if (email) {
      return (
        <a href={`mailto:${email}`} className="text-primary hover:underline">
          {email}
        </a>
      );
    }

    if (name) {
      return <span>{name}</span>;
    }

    return null;
  };

  return (
    <OGDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <OGDialogContent ref={dialogRef} className="h-[600px] w-11/12 max-w-4xl overflow-hidden p-0">
        <div className="flex h-full flex-row">
          {/* Left side - Avatar (50%) */}
          <div className="relative h-full w-1/2 overflow-hidden">
            {renderAgentAvatar(agent, { square: true, showBorder: false })}
          </div>

          {/* Right side - Content (50%) */}
          <div className="relative flex w-1/2 flex-col justify-between p-8">
            {/* Copy link button - positioned next to close button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-14 top-4 h-4 w-4 rounded-sm p-0 opacity-70 ring-ring-primary ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              aria-label={localize('com_agents_copy_link')}
              onClick={handleCopyLink}
              title={localize('com_agents_copy_link')}
            >
              <Link />
            </Button>

            {/* Category badge - top right */}
            {showCategoryTag && agent?.category && categoryLabel && (
              <div className="absolute right-8 top-16">
                <span
                  className="rounded-full px-4 py-1.5 text-sm font-medium"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-text)' }}
                >
                  {categoryLabel}
                </span>
              </div>
            )}

            {/* Content container */}
            <div className="flex flex-col gap-6">
              {/* Agent name */}
              <h2 className="mt-24 text-4xl font-bold text-text-primary">
                {agent?.name || localize('com_agents_loading')}
              </h2>

              {/* Contact info */}
              {agent?.support_contact && formatContact() && (
                <div className="text-sm text-text-secondary">
                  {localize('com_agents_contact')}: {formatContact()}
                </div>
              )}

              {/* Agent description */}
              <div className="flex-1 whitespace-pre-wrap text-lg text-text-primary">
                {agent?.description}
              </div>
            </div>

            {/* Action button - bottom */}
            <Button
              className="mt-auto w-full bg-[#7ED321] text-white hover:bg-[#6BC31F]"
              onClick={handleStartChat}
              disabled={!agent}
            >
              {localize('com_agents_start_chat')}
            </Button>
          </div>
        </div>
      </OGDialogContent>
    </OGDialog>
  );
};

export default AgentDetail;
