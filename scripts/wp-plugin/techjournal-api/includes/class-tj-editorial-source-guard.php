<?php
/**
 * Evita la pubblicazione di notizie senza un link a una fonte editoriale.
 * Guide, offerte, recensioni e confronti sono esclusi. I post già pubblicati
 * non vengono modificati retroattivamente.
 *
 * @package TechJournal_API
 */

declare(strict_types=1);

if (!defined('ABSPATH')) {
    exit;
}

class TJ_Editorial_Source_Guard {

    private const NOTICE_PREFIX = 'tj_source_guard_blocked_';

    public function register(): void {
        add_filter('wp_insert_post_data', [$this, 'require_source_for_first_publication'], 99, 4);
        add_action('admin_notices', [$this, 'render_notice']);
    }

    /**
     * @param array<string, mixed> $data
     * @param array<string, mixed> $postarr
     * @param array<string, mixed> $unsanitized_postarr
     * @return array<string, mixed>
     */
    public function require_source_for_first_publication(
        array $data,
        array $postarr,
        array $unsanitized_postarr,
        bool $update
    ): array {
        unset($unsanitized_postarr);
        if (($data['post_type'] ?? '') !== 'post' || ($data['post_status'] ?? '') !== 'publish') {
            return $data;
        }

        $post_id = isset($postarr['ID']) ? absint($postarr['ID']) : 0;
        if ($update && $post_id > 0) {
            $existing = get_post($post_id);
            if ($existing instanceof WP_Post && $existing->post_status === 'publish') {
                return $data;
            }
        }

        $title = isset($data['post_title']) ? (string) $data['post_title'] : '';
        $category_ids = isset($postarr['post_category']) && is_array($postarr['post_category'])
            ? array_map('absint', $postarr['post_category'])
            : [];
        if (!array_key_exists('post_category', $postarr) && $post_id > 0) {
            $existing_categories = wp_get_post_categories($post_id, ['fields' => 'ids']);
            if (is_array($existing_categories)) {
                $category_ids = array_map('absint', $existing_categories);
            }
        }
        if ($this->is_exempt($title, $category_ids)) {
            return $data;
        }

        $content = isset($data['post_content']) ? (string) $data['post_content'] : '';
        if ($this->has_editorial_source($content)) {
            return $data;
        }

        // Impedisce la pubblicazione prima che WordPress esegua gli hook
        // successivi (feed, cache, social webhook). L'avviso spiega come
        // completare il contenuto senza eliminare il testo inserito.
        $data['post_status'] = 'draft';
        $user_id = get_current_user_id();
        if ($user_id > 0) {
            set_transient(self::NOTICE_PREFIX . $user_id, true, 120);
        }
        return $data;
    }

    /** @param list<int> $category_ids */
    private function is_exempt(string $title, array $category_ids): bool {
        if (preg_match('/\b(?:recensione|review|confronto|versus|vs\.?)\b/i', $title) === 1) {
            return true;
        }
        foreach ($category_ids as $category_id) {
            $term = get_term($category_id, 'category');
            if ($term instanceof WP_Term && in_array($term->slug, ['guide', 'offerte'], true)) {
                return true;
            }
        }
        return false;
    }

    private function has_editorial_source(string $html): bool {
        if (preg_match_all('/<h([2-4])\b[^>]*>(.*?)<\/h\1\s*>/is', $html, $headings, PREG_OFFSET_CAPTURE) === false) {
            return false;
        }

        $source_heading = null;
        $next_heading_offset = strlen($html);
        foreach ($headings[0] as $index => $heading) {
            $label = html_entity_decode(wp_strip_all_tags((string) $headings[2][$index][0]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            $label = trim(preg_replace('/\s+/', ' ', $label) ?? $label);
            if ($source_heading === null && preg_match('/^(?:fonti|fonti e riferimenti|fonti consultate|fonti e approfondimenti|riferimenti)\s*:?$/i', $label) === 1) {
                $source_heading = (int) $heading[1] + strlen((string) $heading[0]);
                continue;
            }
            if ($source_heading !== null) {
                $next_heading_offset = (int) $heading[1];
                break;
            }
        }
        if ($source_heading === null) {
            return false;
        }

        $source_section = substr($html, $source_heading, max(0, $next_heading_offset - $source_heading));
        if (preg_match_all('/<a\b[^>]*\bhref\s*=\s*(["\'])(.*?)\1[^>]*>/is', $source_section, $matches) === false) {
            return false;
        }

        $site_host = strtolower((string) wp_parse_url(home_url('/'), PHP_URL_HOST));
        $excluded_hosts = [
            'amazon.it', 'amazon.com', 'amazon.de', 'amazon.fr', 'amazon.es', 'amazon.co.uk',
            'amzn.to', 'geni.us', 'bit.ly',
        ];
        foreach ($matches[2] as $href) {
            $url = html_entity_decode(trim((string) $href), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            $scheme = strtolower((string) wp_parse_url($url, PHP_URL_SCHEME));
            $host = strtolower((string) wp_parse_url($url, PHP_URL_HOST));
            $host = preg_replace('/^www\./', '', $host) ?? $host;
            $own_host = preg_replace('/^www\./', '', $site_host) ?? $site_host;
            if (!in_array($scheme, ['http', 'https'], true) || $host === '' || $host === $own_host) {
                continue;
            }
            foreach ($excluded_hosts as $excluded) {
                if ($host === $excluded || str_ends_with($host, '.' . $excluded)) {
                    continue 2;
                }
            }
            return true;
        }
        return false;
    }

    public function render_notice(): void {
        if (!current_user_can('edit_posts')) {
            return;
        }
        $user_id = get_current_user_id();
        if ($user_id < 1 || !get_transient(self::NOTICE_PREFIX . $user_id)) {
            return;
        }
        delete_transient(self::NOTICE_PREFIX . $user_id);
        echo '<div class="notice notice-error is-dismissible"><p>';
        echo esc_html('Pubblicazione fermata: aggiungi nel testo un link alla fonte editoriale o primaria. I link interni e quelli commerciali non contano come fonti. Il contenuto è stato conservato come bozza.');
        echo '</p></div>';
    }
}
