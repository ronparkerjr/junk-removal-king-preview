( function( $ ) {
    'use strict';

    window.viba_portfolio = {
        init: function() {
            window.viba_portfolio_layout();
            window.viba_portfolio_fit_window_width();
            window.viba_portfolio_filter();
            window.viba_portfolio_load_more();
            window.viba_portfolio_likes();
            window.viba_portfolio_hoverdirections();
            window.viba_portfolio_max_height();
            window.viba_portfolio_on_resize();
            window.viba_portfolio_single_media();
            window.viba_portfolio_open_with_ajax();
            window.viba_portfolio_lightbox();
        },
        afterLoadMore : function() {
            window.viba_portfolio_hoverdirections();
            window.viba_portfolio_max_height();
            window.viba_portfolio_on_resize();
        },
        afterOpenWithAjax : function() {
            window.viba_portfolio_single_media();
            window.viba_portfolio_mediaelement();
        },
        unbindEvents: function() {
            $( document ).off( '.viba_portfolio' );
            $( window ).off( '.viba_portfolio' );
        },
        scrollElement: 'html, body'
    };

    $( document ).on( 'ready', function() {
        window.viba_portfolio.init();
    });

    if ( typeof window.viba_portfolio_likes !== 'function' ) {
        window.viba_portfolio_likes = function() {
            $( document ).on( 'click.viba_portfolio', '.viba-portfolio-likes', function( event ) {
                event.preventDefault();
                window.viba_portfolio_likes_ajax( $( this ), 'true' );
            });

            $( '.viba-portfolio-ajax-likes .viba-portfolio-likes' ).each( function() {
                window.viba_portfolio_likes_ajax( $( this ), 'false' );
            });
        };
    }

    if ( typeof window.viba_portfolio_likes_ajax !== 'function' ) {
        window.viba_portfolio_likes_ajax = function( link, click ) {

            if( link.hasClass( 'active' ) && click == 'true' ) return;

            if ( 'true' == click ) {
                link.addClass( 'js-vp-loading' );
            }

            var id = link.data( 'id' );
            $.ajax({
                url: window.viba_portfolio_ajax.ajax_url,
                    data: {
                        action: 'viba_portfolio_likes',
                        post_id: id,
                        click: click
                    },
                    success: function( data ) {
                        data = $.parseJSON( data );
                        link.removeClass( 'js-vp-loading' );

                        if ( data.type == 'success' ) {
                            $( '.viba-portfolio-likes[data-id='+id+']' ).each( function() {
                                $( this ).addClass( 'active' ).find( '.viba-portfolio-likes-count' ).text( data.likes );
                            });
                        }

                        if ( click == 'false' ) {
                            link.removeClass( 'active' ).find( '.viba-portfolio-likes-count' ).text( data.likes );
                            if ( data.type == 'active' ) {
                                link.addClass( 'active' );
                            }
                        }
                    }
            });
        };
    }

    if ( typeof window.viba_portfolio_fit_window_width !== 'function' ) {
        window.viba_portfolio_fit_window_width = function() {

            $( window ).on( 'resize.viba_portfolio', function() {

                var $this = $( '.vp-size-fullwidth' ),
                    site = $( 'html' ),
                    padding = $this.outerWidth() - $this.width(),
                    width = site.width() - padding,
                    left = site.offset().left;

                $this.width( width ).offset({ left: left });

            }).resize();
        };
    }

    if ( typeof window.viba_portfolio_hoverdirections !== 'function' ) {
        window.viba_portfolio_hoverdirections = function() {

            $( '.vp-direction-aware .viba-portfolio-item-inner' ).hoverdirections({
                prefix_in: 'vp-in',
                prefix_out: 'vp-out'
            });
        };
    }

    if ( typeof window.viba_portfolio_max_height !== 'function' ) {
        window.viba_portfolio_max_height = function() {

            if ( $( '.viba-portfolio-max-height' ).length ) {
                // add max-height to elements for css animations
                $( document ).on( 'mouseenter.viba_portfolio', '.viba-portfolio-item-inner', function() {
                    var $max_height = $( this ).find( '.viba-portfolio-max-height' );

                    $max_height.each( function(){
                        $( this ).css( { maxHeight : $( this ).get(0).scrollHeight + 'px' } );
                    });

                }).on( 'mouseleave.viba_portfolio', '.viba-portfolio-item-inner', function() {
                    $( '.viba-portfolio-max-height' ).css( { maxHeight : '0px' } );
                });
            }
        };
    }

    if ( typeof window.viba_portfolio_on_resize !== 'function' ) {
        window.viba_portfolio_on_resize = function() {

            $( window ).on( 'resize.viba_portfolio', function() {

                if ( $( '.viba-portfolio-js-height' ).length ) {
                    $( '.viba-portfolio-item-inner' ).each( function() {
                        var contentHeight = $( this ).find( '.viba-portfolio-content' ).outerHeight(),
                            maxHeight = $( this ).find( '.viba-portfolio-max-height' ).length ? $( this ).find( '.viba-portfolio-max-height' ).get(0).scrollHeight : 0,
                            height = contentHeight + maxHeight;
                        $( this ).find( '.viba-portfolio-js-height' ).css( 'padding-bottom', height );
                    });
                }

                if ( $( '.viba-portfolio-js-width' ).length ) {
                    $( '.viba-portfolio-item-inner' ).each( function() {
                        var contentWidth = $( this ).find( '.viba-portfolio-content' ).outerWidth();
                        $( this ).find( '.viba-portfolio-js-width' ).css( 'padding-right', contentWidth );
                    });
                }

            }).resize();
        };
    }

    if ( typeof window.viba_portfolio_mediaelement !== 'function' ) {
        window.viba_portfolio_mediaelement = function() {

            if ( typeof window.jQuery.fn.mediaelementplayer !== 'undefined') {

                var $audio_shortcode = $('audio.wp-audio-shortcode' ),
                    $video_shortcode = $('video.wp-video-shortcode' );

                // add mime-type aliases to MediaElement plugin support
                window.mejs.plugins.silverlight[0].types.push('video/x-ms-wmv');
                window.mejs.plugins.silverlight[0].types.push('audio/x-ms-wma');

                $(function () {
                    var settings = {};

                    if ( typeof window._wpmejsSettings !== 'undefined' ) {
                        settings = window._wpmejsSettings;
                    }

                    settings.success = function (mejs) {
                        var autoplay, loop;

                        if ( 'flash' === mejs.pluginType ) {
                            autoplay = mejs.attributes.autoplay && 'false' !== mejs.attributes.autoplay;
                            loop = mejs.attributes.loop && 'false' !== mejs.attributes.loop;

                            if ( autoplay ) {
                                mejs.addEventListener( 'canplay', function () {
                                    mejs.play();
                                }, false );
                            }

                            if ( loop ) {
                                mejs.addEventListener( 'ended', function () {
                                    mejs.play();
                                }, false );
                            }
                        }
                    };

                    if ( ! $audio_shortcode.hasClass( 'mejs-audio' ) ) {
                        $audio_shortcode.mediaelementplayer( settings );
                    }

                    if ( ! $video_shortcode.parent( 'mejs-mediaelement' ).length ) {
                        $video_shortcode.mediaelementplayer( settings );
                    }

                });

            }

            if ( typeof window.WPPlaylistView !== 'undefined') {
                $( '.wp-playlist' ).each( function() {
                    return new window.WPPlaylistView({ el: this });
                });
            }
        };
    }

    if ( typeof window.viba_portfolio_spinner !== 'function' ) {
        window.viba_portfolio_spinner = function( el, spinner ) {

            var loader = '';

            switch ( spinner ) {
                case 1:
                    loader = '<div class="vp-loader vp-loader-1"></div>';
                    break;
                case 2:
                    loader = '<div class="vp-loader vp-loader-2"></div>';
                    break;
                case 3:
                    loader = '<div class="vp-loader vp-loader-3"></div>';
                    break;
                case 4:
                    loader = '<div class="vp-loader vp-loader-4"></div>';
                    break;
                case 5:
                    loader = '<div class="vp-loader vp-loader-5"></div>';
                    break;
                case 6:
                    loader = '<div class="vp-loader vp-loader-6"></div>';
                    break;
                case 7:
                    loader = '<div class="vp-loader vp-loader-7"></div>';
                    break;
                case 8:
                    loader = '<div class="vp-loader vp-loader-8"></div>';
                    break;
                case 9:
                    loader = '<div class="vp-loader vp-loader-9"><div></div><div></div><div></div></div>';
                    break;
                case 10:
                    loader = '<div class="vp-loader vp-loader-10"></div>';
                    break;
                case 11:
                    loader = '<div class="vp-loader vp-loader-11"></div>';
                    break;
                case 12:
                    loader = '<div class="vp-loader vp-loader-12"></div>';
                    break;
            }

            el.append( '<div class="viba-portfolio-loader">' + loader + '</div>' );
        };
    }

    if ( typeof window.viba_portfolio_loading_animations !== 'function' ) {
        window.viba_portfolio_loading_animations = function( $viba ) {

            var is_staggered = $viba.hasClass( 'vp-loading-animation-stagger' );
            var is_carousel = $viba.hasClass( 'vp-layout-carousel' );
            var isBlockEditor = window.wp !== undefined && window.wp.blockEditor !== undefined;

            if ( isBlockEditor ) {
                return;
            }

            if ( is_staggered ) {
            if ('IntersectionObserver' in window) {
                    if ( is_carousel ) {
                        var carouselObserver = new IntersectionObserver( function( entries ) {
                            entries.forEach( function( entry ) {
                                if ( entry.isIntersecting ) {
                                    var $carousel = $( entry.target );
                                    $carousel.find( '.viba-portfolio-item:not(.vp-item-loaded)' ).each( function( i ) {
                                        var $this = $( this );
                                        setTimeout( function() {
                                            $this.addClass( 'vp-item-loaded' );
                                        }, 80 * i );
                                    });
                                }
                            });
                        }, { threshold: [0.4] });

                        carouselObserver.observe( $viba.get(0) );

                    } else {
                        var collection = [];
                        var stagger_animation = function() {
                            // wait 50ms for the collection to full with all items
                            setTimeout( function() {
                                $.each( collection, function( index, element ) {
                                    var stagger = 80 * index;
                                    setTimeout( function() {
                                        element.addClass( 'vp-item-loaded' );
                                    }, stagger );
                                });
                                collection = [];
                            }, 50 );
                        };
                        var observer = new IntersectionObserver( function( entries ) {
                            entries.forEach( function( entry ) {
                                if ( entry.isIntersecting ) {
                                    collection.push( $( entry.target ) );
                                    stagger_animation();
                                }
                            });
                        }, { threshold: [0.4] });
                        $viba.find( '.viba-portfolio-item:not(.vp-item-loaded)' ).each( function( i ) {
                            observer.observe( this );
                        });
                    }
                } else {
                $viba.find( '.viba-portfolio-item:not(.vp-item-loaded)' ).each( function( i ) {
                    var $this = $( this );
                    setTimeout( function() {
                        $this.addClass( 'vp-item-loaded' );
                    }, 80 * i );
                });
                }
            } else {
                $viba.find( '.viba-portfolio-item:not(.vp-item-loaded)' ).addClass( 'vp-item-loaded' );
            }
        };
    }

    if ( typeof window.viba_portfolio_lightbox !== 'function' ) {
        window.viba_portfolio_lightbox = function() {

            var lightbox = {
                $lightbox: null,
                $figure: null,
                $caption: null,
                images: [],
                cached_images: new window.Map(),
                current_index: 0,
                is_gallery: false,

                init: function() {
                    var markup = '<div class="viba-portfolio-lightbox">'+
                        '<div class="viba-portfolio-lightbox-container">'+
                            '<div class="viba-portfolio-lightbox-top-bar">'+
                                '<div class="viba-portfolio-lightbox-counter"></div>'+
                                '<button class="viba-portfolio-lightbox-close" title="Close"></button>'+
                            '</div>'+
                            '<div class="viba-portfolio-lightbox-figure">'+
                            '</div>'+
                            '<div class="viba-portfolio-lightbox-caption"></div>'+
                        '</div>'+
                        '<button class="viba-portfolio-lightbox-arrow viba-portfolio-lightbox-arrow-prev" title="Previous (left arrow)"></button>'+
                        '<button class="viba-portfolio-lightbox-arrow viba-portfolio-lightbox-arrow-next" title="Next (right arrow)"></button>'+
                    '</div>';

                    $( 'html' ).addClass( 'viba-portfolio-lightbox-open' );
                    $( 'body' ).append( markup );

                    this.elements();
                    this.bind_events();

                    if ( this.is_gallery ) {
                        this.$lightbox.attr( 'data-is-gallery', true );
                    }
                },

                elements: function() {
                    this.$lightbox = $( '.viba-portfolio-lightbox' );
                    this.$figure = $( '.viba-portfolio-lightbox-figure' );
                    this.$caption = $( '.viba-portfolio-lightbox-caption' );
                    this.$counter = $( '.viba-portfolio-lightbox-counter' );
                },

                bind_events: function() {
                    $( document ).on( 'keydown.viba_portfolio', this.on_keydown );
                    $( document ).on( 'click.viba_portfolio', '.viba-portfolio-lightbox', this.on_close_click );
                    if ( this.is_gallery ) {
                    $( document ).on( 'click.viba_portfolio', '.viba-portfolio-lightbox-arrow', this.on_arrow_click );
                    }
                },

                unbind_events: function() {
                    $( document ).off( 'keydown.viba_portfolio', this.on_keydown );
                    $( document ).off( 'click.viba_portfolio', '.viba-portfolio-lightbox-arrow', this.on_arrow_click );
                    $( document ).off( 'click.viba_portfolio', '.viba-portfolio-lightbox', this.on_close_click );
                },

                on_close_click: function( e ) {
                    e.preventDefault();
                    e.stopPropagation();
                    var $target = $( e.target );

                    if (
                        ! $target.hasClass( 'viba-portfolio-lightbox-image' ) &&
                        ! $target.hasClass( 'viba-portfolio-lightbox-caption' ) &&
                        ! $target.hasClass( 'viba-portfolio-lightbox-arrow' )
                    ) {
                        lightbox.close();
                    }
                },

                on_arrow_click: function( e ) {
                    e.preventDefault();
                    var $target = $( e.target );
                    if ( $target.hasClass( 'viba-portfolio-lightbox-arrow-prev' ) ) {
                        lightbox.prev();
                    } else {
                        lightbox.next();
                    }
                },

                on_keydown: function( e ) {
                    if ( e.keyCode == 27 ) {
                        lightbox.close();
                    }

                    if ( e.keyCode == 37 ) {
                        lightbox.prev();
                    }

                    if ( e.keyCode == 39 ) {
                        lightbox.next();
                    }
                },

                open: function( images, index ) {
                    this.images = images;
                    this.current_index = index;
                    this.is_gallery = this.images.length > 1 ? true : false;
                    this.cached_images.clear();

                    this.init();
                    this.load_image( index );

                    setTimeout( function() {
                        lightbox.$lightbox.addClass( 'js-vp-ready' );
                    }, 10 );
                },

                close: function() {
                    this.unbind_events();
                    this.$lightbox.removeClass( 'js-vp-ready' );
                    $( 'html' ).removeClass( 'viba-portfolio-lightbox-open' );
                    setTimeout( function() {
                        lightbox.$lightbox.remove();
                    }, 200 );
                },

                load_image: function( index ) {
                    this.current_index = index;
                    var $img = null;

                    if ( this.cached_images.get( index ) ) {
                        $img = this.cached_images.get( index );
                        this.$lightbox.remove( 'js-vp-img-loading' );
                    } else {
                        this.$lightbox.addClass( 'js-vp-img-loading' );

                        $img = $( '<img>', {
                            src: this.images[index].src,
                            alt: this.images[index].alt,
                            class: 'viba-portfolio-lightbox-image',
                            'data-index': index
                        });

                        $img.on( 'load', function() {
                            var $this = $( this );
                            lightbox.cached_images.set( $this.data( 'index' ), $this );
                            lightbox.$lightbox.removeClass( 'js-vp-img-loading' );
                            lightbox.preload_images();
                        } );
                    }

                    this.$figure.empty().prepend( $img );
                    this.$caption.empty().append( this.images[index].caption );

                    if ( this.is_gallery ) {
                        this.$counter.text( ( index + 1 ) + ' / ' + this.images.length );
                    }
                },

                preload_images: function() {
                    var preload = [
                        this.get_prev_index(),
                        this.get_next_index()
                    ];

                    var imageLoaded = function() {
                        var $this = $( this );
                        lightbox.cached_images.set( $this.data( 'index' ), $this );
                    };

                    for ( var i = 0; i < preload.length; i++ ) {
                        var index = preload[i];

                        var $img = $( '<img>', {
                            src: this.images[index].src,
                            alt: this.images[index].alt,
                            class: 'viba-portfolio-lightbox-image',
                            'data-index': index
                        });

                        $img.on( 'load', imageLoaded );
                    }
                },

                prev: function() {
                    var prev_index = this.get_prev_index();
                    this.load_image( prev_index );
                },

                next: function() {
                    var next_index = this.get_next_index();
                    this.load_image( next_index );
                },

                get_prev_index: function() {
                    var prev_index = this.current_index - 1;
                    if ( prev_index < 0 ) {
                        prev_index = this.images.length - 1;
                    }
                    return prev_index;
                },

                get_next_index: function() {
                    var next_index = this.current_index + 1;
                    if ( next_index >= this.images.length ) {
                        next_index = 0;
                    }
                    return next_index;
                },
            };

            $( document).on( 'click.viba_portfolio', '.vp-zoom-button, .viba-portfolio-media-link', function( e ) {
                e.preventDefault();
                e.stopPropagation();

                var $this = $( this ),
                    wrapper = '.viba-portfolio',
                    item = '.viba-portfolio-item',
                    caption = '.viba-portfolio-title .viba-portfolio-link';

                if ( $this.parents( '.viba-portfolio-gallery' ).length ) {
                    wrapper = '.viba-portfolio-gallery';
                    item = '.viba-portfolio-gallery-item';
                } else if ( $this.parents( '.viba-portfolio-single-media' ).length ) {
                    wrapper = '.viba-portfolio-single-media';
                    item = '.viba-portfolio-single-thumbnail';
                }

                var $wrapper = $this.parents( wrapper ),
                    $items = $wrapper.find( item ),
                    $item = $this.parents( item ),
                    index = Math.max(0, $items.index( $item ) ),
                    images = [];

                $items.each( function() {
                    var $this = $( this );
                    var $link = $this.find( '.viba-portfolio-media-link, .vp-zoom-button' );
                    var $img = $this.find( '.viba-portfolio-thumbnail' );
                    var $caption = $this.find( caption );

                    var img = {
                        src: $link.attr( 'href' ),
                        alt: $img.attr( 'alt' ),
                        caption: $caption.text(),
                    };

                    images.push( img );
                } );

                if ( images.length ) {
                lightbox.open( images, index );
                }
            });
        };
    }

    if ( typeof window.viba_portfolio_layout !== 'function' ) {
        window.viba_portfolio_layout = function() {

            var isBlockEditor = window.wp !== undefined && window.wp.blockEditor !== undefined;

            $( '.viba-portfolio:not(.js-vp-layout-ready)' ).each( function( index, value ) {

                var $this = $( this ),
                    $vp_wrapper = $this.parents( '.viba-portfolio-wrapper' ),
                    loading_duration = $this.data( 'loading-duration' ),
                    transition_duration = $this.data( 'transition-duration' );

                $this.addClass( 'js-vp-layout-ready' );

                if ( $vp_wrapper.hasClass( 'vp-size-fullwidth' ) ) {
                    $( 'html' ).addClass( 'vp-html-overflow' );
                }

                $this.css( '--vp-loading-duration', loading_duration + 'ms' );
                $vp_wrapper.addClass( 'js-vp-ready' );

                // Grid Layout
                if ( $this.hasClass( 'vp-isotope' ) ) {

                    var hidden_style = $this.data( 'isotope-hidden-style' ),
                        visible_style = $this.data( 'isotope-visible-style' ),
                        columnn_width = '.viba-portfolio-item';

                    if ( $this.hasClass( 'vp-layout-multi-size-grid' ) ) {
                        columnn_width = '.viba-portfolio-item-default';
                    }

                    $this.apalodi_isotope({
                        itemSelector : '.viba-portfolio-item',
                        layoutMode: $this.hasClass('vp-layout-classic-grid') ? 'fitRows' : 'packery',
                        fitRows: {
                            gutter: -0.01
                        },
                        packery: {
                            columnWidth: columnn_width
                        },
                        filter: '*',
                        transitionDuration: isBlockEditor ? 0 : 400,
                        hiddenStyle: {
                            opacity: 0,
                            transform: hidden_style,
                        },
                        visibleStyle: {
                            opacity: 1,
                            transform: visible_style,
                        }
                    });

                }

                // Carousel Layout
                if ( $this.hasClass( 'vp-layout-carousel' ) ) {

                    $this.apalodi_owlCarousel( {
                        theme: 'viba-portfolio-owl',
                        itemsCustom : [
                            [0, $this.data( 'col-mp' )],
                            [480, $this.data( 'col-ml' )],
                            [768, $this.data( 'col-tp' )],
                            [960, $this.data( 'col-tl' )],
                            [1124, $this.data( 'col-ds' )],
                            [1400, $this.data( 'col-dl' )]
                        ],
                        navigation: true,
                        navigationText : false,
                        pagination: true,
                        mouseDrag: isBlockEditor ? false : true,
                        touchDrag: isBlockEditor ? false : true,
                        slideSpeed: transition_duration,
                        rewindSpeed: transition_duration / 2,
                        addClassActive: true,
                        autoHeight: false,
                        beforeUpdate : function() {
                            $this.find('.owl-item').css({ 'transition-duration': '0ms' });
                        },
                        afterUpdate : function() {
                            $this.find('.owl-item').css({ 'transition-duration': transition_duration+'ms' });
                        },
                        afterAction : function() {
                            var $item = $this.find( '.owl-item.active' ),
                                array = [];
                            $item.each( function() {
                                array.push( $( this ).outerHeight( true ) );
                            });
                            var max = Math.max.apply( Math, array );
                            $this.find( '.owl-wrapper-outer' ).css({ 'height': max });
                        }
                    });
                }

                window.window.viba_portfolio_loading_animations( $this );

            });
        };
    }

    if ( typeof window.viba_portfolio_filter !== 'function' ) {
        window.viba_portfolio_filter = function() {

            if ( window.location.hash ) {
                setTimeout( function() {
                    var hash_filter = window.location.hash.substr(1);
                    if ( $( '.viba-portfolio-filter a[data-isotope-filter=".'+ hash_filter +'"]' ).length > 0 ) {
                        $( '.viba-portfolio-filter a[data-isotope-filter=".'+ hash_filter +'"]' ).trigger( 'click' );
                    }
                }, 130 );
            }

            $( document ).on( 'click.viba_portfolio', '.viba-portfolio-filter a', function( event ) {
                event.preventDefault();

                var $this = $( this ),
                    filter = $this.attr( 'data-isotope-filter' ),
                    $viba = $this.parents( '.viba-portfolio-filter' ).next( $( 'viba-portfolio' ) ),
                    transition_duration = $viba.data( 'transition-duration' );

                $this.parents( '.viba-portfolio-filter' ).find( 'a' ).removeClass( 'selected' );
                $this.addClass( 'selected' );

                $viba.apalodi_isotope( {
                filter: filter,
                transitionDuration: transition_duration
                } );

                if ( $this.parents( '.viba-portfolio-filter' ).find( '.vp-filter-dropdown-button' ).length ) {
                    var $filter_button = $this.parents( '.viba-portfolio-filter' ).find( '.vp-filter-button' ),
                        selected_text = $this.text();
                    $filter_button.text( selected_text );
                }

            });

            $( document ).on ( 'click.viba_portfolio', '.vp-filter-button', function( event ) {
                var $this = $( this );
                $this.toggleClass( 'selected' );
                if ( $this.parents( '.viba-portfolio-filter' ).hasClass( 'vp-filter-slide-in' ) ) {
                    $this.next( '.viba-portfolio-filter-list' ).slideToggle(400);
                }
                else {
                    $this.next( '.viba-portfolio-filter-list' ).toggleClass( 'selected' );
                }
            });

            $( document ).on( 'click.viba_portfolio', '.viba-portfolio-widget-filter a', function( event ) {
                event.preventDefault();

                var $this = $( this ),
                    filter = $this.attr( 'data-isotope-filter' ),
                    $viba = $( '.viba-portfolio.vp-isotope' ),
                    transition_duration = $viba.data( 'transition-duration' );

                $this.parents( '.viba-portfolio-widget-filter' ).find( 'a' ).removeClass( 'selected' );
                $this.addClass( 'selected' );
                $viba.apalodi_isotope( {
                    filter: filter,
                    transitionDuration: transition_duration
                } );

            });
        };
    }

    if ( typeof window.viba_portfolio_load_more !== 'function' ) {
        window.viba_portfolio_load_more = function() {

            var viba_portfolio_load_more        = '.vp-pagination-load-more',
                viba_portfolio_loading_class    = 'js-vp-loading',
                viba_portfolio_clicked          = false;

            $( document ).on( 'click.viba_portfolio', '.vp-load-more', function( event ) {
                event.preventDefault();

                if ( viba_portfolio_clicked ) {
                    return false;
                }

                var $this = $( this ),
                    post_per_page = parseInt( $this.data( 'post-per-page' ) ),
                    offset = parseInt( $this.data( 'offset' ) ),
                    count_posts = parseInt( $this.data( 'count-posts' ) ),
                    query_args = $this.data( 'query-args' ),
                    current_style = $this.parents( '.viba-portfolio-wrapper' ).data( 'style' ),
                    shortcode_atts = $this.data( 'shortcode-atts' ) ? $this.data( 'shortcode-atts' ) : false;

                $this.addClass( viba_portfolio_loading_class );

                viba_portfolio_clicked = true;

                $.ajax({
                    type: 'GET',
                    url: window.viba_portfolio_ajax.ajax_url,
                    data: {
                        action: 'viba_portfolio_load_more',
                        offset: offset,
                        query_args: query_args,
                        current_style: current_style,
                        shortcode_atts: shortcode_atts
                    },

                    success: function( data ) {

                        data = $.parseJSON( data );
                        viba_portfolio_clicked = false;

                        if ( data.type == 'success' ) {

                            var $new_items = $( data.html ).filter( '.viba-portfolio-item' ),
                                $container = $this.parents( viba_portfolio_load_more ).prev( '.viba-portfolio' );

                            // Update offset
                            $this.data( 'offset', offset + post_per_page );

                            $this.removeClass( viba_portfolio_loading_class );
                            $container
                                .append( $new_items )
                                .apalodi_isotope({ transitionDuration: 0 })
                                .apalodi_isotope( 'appended', $new_items );

                            window.viba_portfolio_loading_animations( $container );

                            // Are there more items to load?
                            if ( offset + post_per_page >= count_posts ) {
                                $this.parents( viba_portfolio_load_more ).slideUp();
                            } else {
                                // Update load more count
                                $this.attr('data-load-more-count', count_posts - ( offset + post_per_page ) );
                            }

                            window.viba_portfolio.afterLoadMore();

                        } else if ( data.type == 'empty' ) {
                            $this.parents( viba_portfolio_load_more ).slideUp();
                        }

                    },

                    error: function() {
                        $this.addClass( 'js-vp-ajax-error' );
                        setTimeout( function() { $this.removeClass( viba_portfolio_loading_class ); }, 3000 );
                        viba_portfolio_clicked = false;
                    }

                });

            });
        };
    }

    if ( typeof window.viba_portfolio_single_media !== 'function' ) {
        window.viba_portfolio_single_media = function() {

            $( '.viba-portfolio-gallery' ).each( function( index, value ) {

                var $this = $( this ),
                    $vp_wrapper = $this.parents( '.viba-portfolio-single-media' );

                $vp_wrapper.addClass( 'js-vp-ready' );

                if ( $this.hasClass( 'viba-portfolio-gallery-grid' ) ) {
                    $this.apalodi_isotope({
                        itemSelector : '.viba-portfolio-gallery-item',
                        masonry: {
                            columnWidth: '.viba-portfolio-gallery-item'
                        },
                    });
                }

                if ( $this.hasClass( 'viba-portfolio-gallery-slider' ) ) {

                    $this.apalodi_owlCarousel( {
                        theme: 'viba-portfolio-owl',
                        singleItem: true,
                        navigation: true,
                        navigationText : false,
                        slideSpeed: 600,
                        rewindSpeed: 400,
                        addClassActive: true,
                        autoHeight: false,
                        afterAction : function() {
                            var $item = $this.find( '.owl-item.active' ),
                                array = [];
                            $item.each( function() {
                                array.push( $( this ).outerHeight( true ) );
                            });
                            var max = Math.max.apply( Math, array );
                            $this.find( '.owl-wrapper-outer' ).css({ 'height': max });
                        }
                    });
                }

                if ( $this.hasClass( 'viba-portfolio-gallery-carousel' ) ) {

                    $this.apalodi_owlCarousel( {
                        theme: 'viba-portfolio-owl',
                        itemsCustom : [
                            [0, 1],
                            [480, 2],
                            [768, 3],
                        ],
                        navigation: true,
                        navigationText : false,
                        slideSpeed: 600,
                        rewindSpeed: 400,
                        addClassActive: true,
                        autoHeight: false,
                        afterAction : function() {
                            var $item = $this.find( '.owl-item.active' ),
                                array = [];
                            $item.each( function() {
                                array.push( $( this ).outerHeight( true ) );
                            });
                            var max = Math.max.apply( Math, array );
                            $this.find( '.owl-wrapper-outer' ).css({ 'height': max });
                        }
                    });

                }

            });
        };
    }

    if ( typeof window.viba_portfolio_open_with_ajax !== 'function' ) {
        window.viba_portfolio_open_with_ajax = function() {

            var viba_portfolio_actions          = '<div class="vp-ajax-actions-wrapper"><div class="vp-ajax-actions"><a class="vp-ajax-prev"><span>'+window.viba_portfolio_ajax.previous+'</span></a><a class="vp-ajax-next"><span>'+window.viba_portfolio_ajax.next+'</span></a><a class="vp-ajax-close"><span>'+window.viba_portfolio_ajax.close+'</span></a></div></div>',
                viba_portfolio_ajax_content     = '<div class="vp-ajax-wrapper"><div class="vp-ajax-content"> ' + viba_portfolio_actions + '<div class="vp-ajax-inner"></div></div></div>';

            var add_markup = function( link ) {
                if ( $( '.vp-ajax-wrapper' ).length ) {
                    return;
                }

                var $this = $( link ).parents( '.viba-portfolio' ),
                    $vp_wrapper = $this.parents( '.viba-portfolio-wrapper' ),
                    spinner = parseInt( $this.data( 'spinner' ) ),
                    style = 'vp-style-' + $vp_wrapper.data( 'style' ),
                    animation = $this.data( 'ajax-animation' ),
                    width = $this.data( 'ajax-width' );

                if ( $this.hasClass( 'vp-ajax-modal' ) ) {
                    $( 'body' ).append( $( viba_portfolio_ajax_content ) );
                    var $ajax_wrapper_modal = $( document ).find( '.vp-ajax-wrapper' );
                    window.viba_portfolio_spinner( $ajax_wrapper_modal, spinner );
                    $ajax_wrapper_modal.addClass( 'js-vp-ajax-modal ' + style + ' ' + animation );
                    $ajax_wrapper_modal.find( '.vp-ajax-content' ).css( 'maxWidth', width + 'px' );
                }

                if ( $this.hasClass( 'vp-ajax-above' ) ) {
                    $( $vp_wrapper ).prepend( $( viba_portfolio_ajax_content ) );
                    var $ajax_wrapper_above = $vp_wrapper.find( '.vp-ajax-wrapper' );
                    window.viba_portfolio_spinner( $ajax_wrapper_above, spinner );
                    $ajax_wrapper_above.addClass( 'js-vp-ajax-slide js-vp-ajax-above' );
                }

                if ( $this.hasClass( 'vp-ajax-below' ) ) {
                    $( $vp_wrapper ).append( $( viba_portfolio_ajax_content ) );
                    var $ajax_wrapper_below = $vp_wrapper.find( '.vp-ajax-wrapper' );
                    window.viba_portfolio_spinner( $ajax_wrapper_below, spinner );
                    $ajax_wrapper_below.addClass( 'js-vp-ajax-slide js-vp-ajax-below' );
                }
            };

            $( document ).on( 'click.viba_portfolio', '.vp-ajax .viba-portfolio-link:not(.vp-ext-link)', function( event ) {
                event.preventDefault();

                add_markup( this );

                var $this = $( this ),
                    link = $this.data( 'path' ),
                    id = $this.data( 'id' ),
                    $viba_portfolio = $this.parents( '.viba-portfolio' ),
                    first_id = $viba_portfolio.find( '.viba-portfolio-item:not(.vp-format-link):first' ).find( '.viba-portfolio-link' ).data( 'id' ),
                    last_id = $viba_portfolio.find( '.viba-portfolio-item:not(.vp-format-link):last' ).find( '.viba-portfolio-link' ).data( 'id' ),
                    prev_id = $this.parents( '.viba-portfolio-item' ).prevAll( '.viba-portfolio-item:not(.vp-format-link):first' ).find( '.viba-portfolio-link' ).data( 'id' ),
                    next_id = $this.parents( '.viba-portfolio-item' ).nextAll( '.viba-portfolio-item:not(.vp-format-link):first' ).find( '.viba-portfolio-link' ).data( 'id' ),
                    $ajax_wrapper = $viba_portfolio.hasClass( 'vp-ajax-modal' ) ? $( document ).find( '.vp-ajax-wrapper' ) : $this.parents( '.viba-portfolio-wrapper' ).find( '.vp-ajax-wrapper' ),
                    $ajax_inner = $ajax_wrapper.find( '.vp-ajax-inner' ),
                    $ajax_slide = $this.parents( '.viba-portfolio-wrapper' ).find(  '.js-vp-ajax-slide' ),
                    $ajax_slide_content = $ajax_slide.find( '.vp-ajax-content' ),
                    offset = $viba_portfolio.data( 'ajax-offset' );

                if ( $viba_portfolio.hasClass( 'vp-layout-carousel' ) )  {
                    prev_id = $this.parents( '.owl-item' ).prevAll( '.owl-item' ).find( '.viba-portfolio-item:not(.vp-format-link)' ).last().find( '.viba-portfolio-link' ).data( 'id' );
                    next_id = $this.parents( '.owl-item' ).nextAll( '.owl-item' ).find( '.viba-portfolio-item:not(.vp-format-link)' ).first().find( '.viba-portfolio-link' ).data( 'id' );
                }

                if ( next_id == null ) { next_id = first_id; }
                if ( prev_id == null ) { prev_id = last_id; }

                $ajax_wrapper.find( '.vp-ajax-next' ).data( 'id', next_id );
                $ajax_wrapper.find( '.vp-ajax-prev' ).data( 'id', prev_id );

                if ( $ajax_slide.length ) {
                    $( window.viba_portfolio.scrollElement ).animate({
                        scrollTop: $ajax_slide.offset().top - offset
                    }, 500);
                }

                $ajax_slide_content.slideUp(400);

                setTimeout( function() {
                    $ajax_wrapper.addClass( 'js-vp-loading' );
                }, 10 );

                if ( $viba_portfolio.hasClass( 'vp-ajax-modal' ) ) {
                    $( 'body' ).addClass( 'vp-modal-open' );
                }

                $.ajax({
                    url: window.viba_portfolio_ajax.ajax_url,
                    data: {
                        action: 'viba_portfolio_open_with_ajax',
                        post_id: id
                    },
                    success: function( data ) {

                        data = $.parseJSON( data );

                        if ( data.type == 'success' ) {

                            $ajax_inner.scrollTop( 0 );
                            $ajax_inner.empty();

                            // wait for animations to finish
                            setTimeout( function() {
                              $ajax_wrapper.addClass( 'js-vp-ajax-ready js-vp-loaded' );
                                var $single_item = $( data.html ).filter( '#viba-portfolio-item-' + id );

                                $single_item.appendTo( $ajax_inner );

                                if ( $ajax_slide.length ) {
                                    $ajax_slide_content.slideDown(400);
                                    $( window.viba_portfolio.scrollElement ).animate({
                                        scrollTop: $ajax_slide.offset().top - offset
                                    }, 250);
                                }

                                window.viba_portfolio.afterOpenWithAjax();

                                setTimeout( function() {
                                    $ajax_wrapper.removeClass( 'js-vp-loading js-vp-loaded' );
                                }, 200 );
                            }, 200 );

                            // Fire Google Analytics pageview
                            if ( 'object' === typeof window._gaq ) {
                                window._gaq.push( [ '_trackPageview', link ] );
                            }
                            if ( 'function' === typeof window.ga ) {
                                window.ga( 'send', 'pageview', link );
                            }

                            // Fire Stetic pageview
                            if ( 'object' === typeof window._fss ) {
                                window._fss.pageUri = link;
                            }

                        }
                    }
                });
            });

            // Prev and next button
            $( document ).on( 'click.viba_portfolio', '.vp-ajax-prev, .vp-ajax-next', function( event ) {
                event.preventDefault();

                var $this = $( this ),
                    actions_id = $( this ).data( 'id' ),
                    $vp_wrapper = $this.parents( '.vp-ajax-wrapper' ).hasClass( 'js-vp-ajax-modal' ) ? $( document ).find( '.viba-portfolio:first' ) : $this.parents( '.viba-portfolio-wrapper' ).find( '.viba-portfolio' );

                $vp_wrapper.find( '.vp-item-' + actions_id ).find( '.viba-portfolio-link:first' ).trigger( 'click' );

            });

            // Close
            $( document ).on( 'click.viba_portfolio', '.vp-ajax-close', function( event ) {
                event.preventDefault();

                var $this = $( this ),
                    $vp_wrapper = $this.parents( '.viba-portfolio-wrapper' ),
                    $ajax_modal = $( document ).find( '.js-vp-ajax-modal' ),
                    $ajax_slide = $vp_wrapper.find( '.js-vp-ajax-slide' ),
                    $ajax_slide_content = $ajax_slide.find( '.vp-ajax-content' ),
                    $ajax_modal_inner = $ajax_modal.find( '.vp-ajax-inner' );

                $ajax_modal.removeClass( 'js-vp-ajax-ready' );
                $ajax_slide.removeClass( 'js-vp-ajax-ready' );
                $ajax_slide_content.slideUp(600);
                $ajax_modal_inner.empty();

                $( '.viba-portfolio-single-media audio, .viba-portfolio-single-media video' ).each( function() {
                    this.player.pause();
                });
                $( '.viba-portfolio-single-media iframe' ).remove();

                $( 'body' ).removeClass( 'vp-modal-open' );
                $( document ).off( 'keydown.viba_portfolio', '**' );

                setTimeout( function() {
                    $( '.vp-ajax-wrapper' ).remove();
                }, 600 );
            });

            // Close modal window if clicked = true, outside
            $( document ).on( 'click.viba_portfolio', '.vp-ajax-wrapper.js-vp-ajax-modal', function( event ) {
                if( ! $( event.target ).closest( '.vp-ajax-content' ).length ) {
                    $( '.vp-ajax-close' ).trigger( 'click' );
                }
            });

            // Close or load prev and next when arrow keys are pressed
            $( document ).on( 'keydown.viba_portfolio', function( e ) {
            if ( $( '.vp-ajax-wrapper.js-vp-ajax-ready' ).length && ! $( '.viba-portfolio-lightbox' ).length ) {
                    if ( e.keyCode === 37 ) {
                        $( '.vp-ajax-prev' ).trigger( 'click' );
                    }
                    if ( e.keyCode === 39 ) {
                        $( '.vp-ajax-next' ).trigger( 'click' );
                    }
                    if ( e.keyCode === 27 ) {
                        $( '.vp-ajax-close' ).trigger( 'click' );
                    }
                }
            });
        };
    }
} )( window.jQuery );
