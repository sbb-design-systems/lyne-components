import type { Rule } from 'eslint';
import { TemplateAnalyzer } from 'eslint-plugin-lit/lib/template-analyzer.js';

const templateTags = new Set(['html', 'svg', 'mathml']);

export default {
  create(context) {
    return {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      TaggedTemplateExpression(node) {
        if (
          node.tag.type !== 'Identifier' ||
          !templateTags.has(node.tag.name) ||
          !node.quasi.quasis.some(({ value }) => value.raw.includes('<!--'))
        ) {
          return;
        }

        const analyzer = TemplateAnalyzer.create(node);
        analyzer.traverse({
          enterCommentNode(comment) {
            const loc =
              comment.sourceCodeLocation &&
              analyzer.resolveLocation(comment.sourceCodeLocation, context.sourceCode);
            context.report({
              node,
              ...(loc ? { loc } : {}),
              messageId: 'useTypeScriptComment',
            });
          },
        });
      },
    };
  },
  meta: {
    docs: {
      description: 'Disallow HTML comments in Lit templates shipped with components.',
    },
    messages: {
      useTypeScriptComment: 'Use a TypeScript comment instead of rendering an HTML comment.',
    },
    type: 'suggestion',
    schema: [],
  },
} satisfies Rule.RuleModule;
