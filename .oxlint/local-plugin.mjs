const EXIT_TYPES = new Set([
  'BreakStatement',
  'ContinueStatement',
  'ReturnStatement',
  'ThrowStatement',
]);

/** Whether control flow can never continue past the given statement. */
function exits(statement) {
  if (!statement) return false;
  if (EXIT_TYPES.has(statement.type)) return true;
  if (statement.type === 'BlockStatement') return statement.body.some(exits);

  if (statement.type === 'IfStatement') {
    return exits(statement.consequent) && exits(statement.alternate);
  }

  if (statement.type === 'TryStatement') {
    const { block, handler, finalizer } = statement;

    return exits(finalizer) || (exits(block) && (!handler || exits(handler.body)));
  }

  return false;
}

const switchDefaultBreak = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Require every switch to have a default case that ends explicitly' },
    fixable: 'code',
    schema: [],
    messages: {
      missingDefault: 'Add a `default` case to this switch, even if it only contains `break`.',
      missingBreak: 'End the `default` case with `break`, `return`, `throw` or `continue`.',
    },
  },
  create(context) {
    const { sourceCode } = context;

    function insertBeforeClosingBrace(fixer, node, buildText) {
      const brace = sourceCode.getLastToken(node);
      const indent = /^\s*/.exec(sourceCode.lines[brace.loc.start.line - 1])[0];

      return fixer.insertTextBefore(brace, buildText(indent));
    }

    return {
      SwitchStatement(node) {
        const lastCase = node.cases.at(-1);
        const defaultCase = node.cases.find((switchCase) => switchCase.test === null);

        if (!defaultCase) {
          // If the last case could fall through, only a person can tell whether that is intended.
          const canFix =
            !lastCase || lastCase.consequent.length === 0 || lastCase.consequent.some(exits);

          context.report({
            node,
            messageId: 'missingDefault',
            fix: canFix
              ? (fixer) =>
                  insertBeforeClosingBrace(
                    fixer,
                    node,
                    (indent) => `  default:\n${indent}    break;\n${indent}`,
                  )
              : null,
          });

          return;
        }

        const { consequent } = defaultCase;
        const isGroupedWithNextCase = consequent.length === 0 && defaultCase !== lastCase;
        if (isGroupedWithNextCase || consequent.some(exits)) return;

        context.report({
          node: defaultCase,
          messageId: 'missingBreak',
          fix(fixer) {
            const onlyBlock =
              consequent.length === 1 && consequent[0].type === 'BlockStatement' && consequent[0];

            if (onlyBlock || defaultCase === lastCase) {
              return insertBeforeClosingBrace(
                fixer,
                onlyBlock || node,
                (indent) => `${onlyBlock ? '  ' : '    '}break;\n${indent}`,
              );
            }

            return fixer.insertTextAfter(defaultCase, '\nbreak;');
          },
        });
      },
    };
  },
};

export default {
  meta: { name: 'local' },
  rules: { 'switch-default-break': switchDefaultBreak },
};
